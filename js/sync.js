/**
 * Reindeer Games Multiplayer Realtime Sync Engine
 *
 * Supports three seamless modes:
 * 1. Firebase Realtime Database (native HTTPS REST + Server-Sent Events — only needs databaseURL!)
 * 2. PeerJS WebRTC Zero-Config Online Mode (works out of the box on GitHub Pages without an account)
 * 3. Local BroadcastChannel + localStorage (always active for instant same-browser multi-tab testing)
 *
 * Bidirectional:
 * - Host -> Students: room state, board, active question, challenge splash, answer reveal, scores
 * - Students -> Host: presence (name, team) and live question answer submissions
 */
window.ReindeerSync = (function () {
  const PEER_PREFIX = "rg-xmas-jeopardy-v1-";
  const STORAGE_PREFIX = "reindeer_games_room_";
  const ANSWERS_STORAGE_PREFIX = "reindeer_games_answers_";
  const FB_STORAGE_KEY = "reindeer_games_firebase_url";

  function normalizeFirebaseUrl(url) {
    if (!url) return "";
    let cleaned = String(url).trim().replace(/\/+$/, "");
    if (cleaned && !/^https?:\/\//i.test(cleaned)) {
      cleaned = "https://" + cleaned;
    }
    return cleaned;
  }

  function getConfiguredFirebaseUrl() {
    try {
      const params = new URLSearchParams(window.location.search);
      const fbParam = params.get("fb");
      if (fbParam) {
        const norm = normalizeFirebaseUrl(fbParam);
        if (norm) return norm;
      }
    } catch (_) {}

    try {
      const saved = localStorage.getItem(FB_STORAGE_KEY);
      if (saved) return normalizeFirebaseUrl(saved);
    } catch (_) {}

    const cfgUrl = window.REINDEER_CONFIG &&
      window.REINDEER_CONFIG.firebaseConfig &&
      window.REINDEER_CONFIG.firebaseConfig.databaseURL;
    return normalizeFirebaseUrl(cfgUrl || "");
  }

  function saveFirebaseUrl(url) {
    const norm = normalizeFirebaseUrl(url);
    try {
      if (norm) localStorage.setItem(FB_STORAGE_KEY, norm);
      else localStorage.removeItem(FB_STORAGE_KEY);
    } catch (_) {}
    return norm;
  }

  function makeClientId() {
    return "stu-" + Math.random().toString(36).slice(2, 10);
  }

  /**
   * HOST SESSION
   */
  class HostSession {
    constructor(roomCode, callbacks) {
      this.roomCode = String(roomCode).toUpperCase().trim();
      this.callbacks = callbacks || {};
      this.firebaseUrl = getConfiguredFirebaseUrl();
      this.mode = this.firebaseUrl ? "firebase" : "peerjs";
      this.currentState = null;
      this.students = new Map(); // clientId -> { clientId, name, teamId, seenAt, via }
      this.peer = null;
      this.peerConns = new Map(); // clientId -> DataConnection
      this.bc = null;
      this.storageHandler = null;
      this.fbPollTimer = null;
      this.cleanupTimer = null;
      this.destroyed = false;

      this._initLocal();
      if (this.firebaseUrl) {
        this._initFirebase();
      } else {
        this._initPeerJS(0);
      }

      this.cleanupTimer = setInterval(() => this._pruneStudents(), 15000);
    }

    _notifyStatus(status, detail) {
      if (this.callbacks.onStatus) {
        this.callbacks.onStatus({ mode: this.mode, status, detail });
      }
    }

    _notifyStudents() {
      if (this.callbacks.onStudentsChange) {
        this.callbacks.onStudentsChange(Array.from(this.students.values()));
      }
    }

    _notifyAnswer(record) {
      if (!record || !record.questionId || !record.clientId) return;
      if (this.callbacks.onAnswer) {
        this.callbacks.onAnswer(record);
      }
    }

    _registerStudent(info, via) {
      if (!info || !info.clientId) return;
      this.students.set(info.clientId, {
        clientId: info.clientId,
        name: info.name || "Student",
        teamId: info.teamId || "",
        seenAt: Date.now(),
        via: via
      });
      this._notifyStudents();
    }

    _pruneStudents() {
      const now = Date.now();
      let changed = false;
      for (const [id, s] of this.students.entries()) {
        if (s.via !== "peerjs" && now - s.seenAt > 35000) {
          this.students.delete(id);
          changed = true;
        }
      }
      if (changed) this._notifyStudents();
    }

    clearRoomAnswers() {
      try {
        localStorage.removeItem(ANSWERS_STORAGE_PREFIX + this.roomCode);
      } catch (_) {}
      if (this.firebaseUrl) {
        fetch(`${this.firebaseUrl}/reindeer_rooms/${this.roomCode}/answers.json`, {
          method: "DELETE"
        }).catch(() => {});
      }
    }

    _initLocal() {
      // Listen for localStorage answer updates (fallback across tabs)
      this.storageHandler = (e) => {
        if (e.key === ANSWERS_STORAGE_PREFIX + this.roomCode && e.newValue) {
          try {
            const map = JSON.parse(e.newValue);
            if (map && typeof map === "object") {
              for (const rec of Object.values(map)) {
                this._notifyAnswer(rec);
              }
            }
          } catch (_) {}
        }
      };
      window.addEventListener("storage", this.storageHandler);

      try {
        if (typeof BroadcastChannel !== "undefined") {
          this.bc = new BroadcastChannel(STORAGE_PREFIX + this.roomCode);
          this.bc.onmessage = (ev) => {
            const msg = ev.data;
            if (!msg || typeof msg !== "object") return;
            if (msg.type === "student_join" || msg.type === "student_ping") {
              this._registerStudent(msg, "local");
              if (this.currentState) {
                this.bc.postMessage({ type: "state", state: this.currentState });
              }
            } else if (msg.type === "student_answer") {
              this._registerStudent(msg, "local");
              this._notifyAnswer(msg);
            } else if (msg.type === "student_leave" && msg.clientId) {
              this.students.delete(msg.clientId);
              this._notifyStudents();
            }
          };
        }
      } catch (_) {}
    }

    _initFirebase() {
      this._notifyStatus("connecting", "Connecting to Firebase Realtime Database...");
      const pollRoom = async () => {
        if (this.destroyed || !this.firebaseUrl) return;
        try {
          const [stuRes, ansRes] = await Promise.all([
            fetch(`${this.firebaseUrl}/reindeer_rooms/${this.roomCode}/students.json`),
            fetch(`${this.firebaseUrl}/reindeer_rooms/${this.roomCode}/answers.json`)
          ]);
          if (!stuRes.ok) throw new Error("HTTP " + stuRes.status);
          const data = await stuRes.json();
          const now = Date.now();
          let changed = false;

          for (const [id, s] of this.students.entries()) {
            if (s.via === "firebase" && (!data || !data[id])) {
              this.students.delete(id);
              changed = true;
            }
          }
          if (data && typeof data === "object") {
            for (const [id, item] of Object.entries(data)) {
              if (item && now - (item.seenAt || 0) < 40000) {
                this.students.set(id, {
                  clientId: id,
                  name: item.name || "Student",
                  teamId: item.teamId || "",
                  seenAt: item.seenAt || now,
                  via: "firebase"
                });
                changed = true;
              }
            }
          }
          if (changed) this._notifyStudents();

          if (ansRes.ok) {
            const ansData = await ansRes.json();
            if (ansData && typeof ansData === "object") {
              for (const [qid, byClient] of Object.entries(ansData)) {
                if (!byClient || typeof byClient !== "object") continue;
                for (const [cid, rec] of Object.entries(byClient)) {
                  if (rec && typeof rec === "object") {
                    this._notifyAnswer({
                      clientId: cid,
                      questionId: qid,
                      name: rec.name || "Student",
                      teamId: rec.teamId || "",
                      answer: rec.answer || "",
                      submittedAt: rec.submittedAt || Date.now()
                    });
                  }
                }
              }
            }
          }

          this._notifyStatus("connected", "Firebase Realtime Database live");
        } catch (err) {
          this._notifyStatus("warning", "Firebase check failed — check DB rules/URL");
        }
      };
      pollRoom();
      this.fbPollTimer = setInterval(pollRoom, 2500);
    }

    _initPeerJS(attempt) {
      const tries = attempt || 0;
      if (typeof window.Peer === "undefined") {
        if (tries < 12 && !this.destroyed) {
          this._notifyStatus("connecting", "Loading online room " + this.roomCode + "...");
          setTimeout(() => this._initPeerJS(tries + 1), 250);
          return;
        }
        this.mode = "local";
        this._notifyStatus("local", "Local browser sync active (add Firebase URL for multi-device)");
        return;
      }
      this._notifyStatus("connecting", "Opening live room " + this.roomCode + "...");
      try {
        const peerId = PEER_PREFIX + this.roomCode.toLowerCase();
        this.peer = new window.Peer(peerId, { debug: 0 });

        this.peer.on("open", () => {
          if (this.destroyed) return;
          this._notifyStatus("connected", "Online P2P Room live (zero-config)");
        });

        this.peer.on("connection", (conn) => {
          if (this.destroyed) return;
          let assignedClientId = conn.peer;

          conn.on("open", () => {
            if (this.currentState) {
              try { conn.send({ type: "state", state: this.currentState }); } catch (_) {}
            }
          });

          conn.on("data", (msg) => {
            if (!msg || typeof msg !== "object") return;
            if (msg.type === "student_join" || msg.type === "student_ping") {
              assignedClientId = msg.clientId || conn.peer;
              this.peerConns.set(assignedClientId, conn);
              this._registerStudent({
                clientId: assignedClientId,
                name: msg.name,
                teamId: msg.teamId
              }, "peerjs");
              if (this.currentState) {
                try { conn.send({ type: "state", state: this.currentState }); } catch (_) {}
              }
            } else if (msg.type === "student_answer") {
              assignedClientId = msg.clientId || conn.peer;
              this.peerConns.set(assignedClientId, conn);
              this._registerStudent({
                clientId: assignedClientId,
                name: msg.name,
                teamId: msg.teamId
              }, "peerjs");
              this._notifyAnswer({
                clientId: assignedClientId,
                questionId: msg.questionId,
                name: msg.name,
                teamId: msg.teamId,
                answer: msg.answer,
                submittedAt: msg.submittedAt || Date.now()
              });
            }
          });

          const onDisconnect = () => {
            this.peerConns.delete(assignedClientId);
            this.students.delete(assignedClientId);
            this._notifyStudents();
          };
          conn.on("close", onDisconnect);
          conn.on("error", onDisconnect);
        });

        this.peer.on("error", (err) => {
          if (this.destroyed) return;
          if (err && err.type === "unavailable-id") {
            this._notifyStatus("warning", "Room code in use online — click New Game for a fresh code");
          } else {
            this._notifyStatus("local", "Online P2P unavailable — local tab sync active");
          }
        });
      } catch (_) {
        this.mode = "local";
        this._notifyStatus("local", "Local tab sync active");
      }
    }

    async publishState(state) {
      if (this.destroyed) return;
      this.currentState = Object.assign({}, state, {
        roomCode: this.roomCode,
        updatedAt: Date.now()
      });

      try {
        localStorage.setItem(STORAGE_PREFIX + this.roomCode, JSON.stringify(this.currentState));
      } catch (_) {}
      if (this.bc) {
        try {
          this.bc.postMessage({ type: "state", state: this.currentState });
        } catch (_) {}
      }

      for (const conn of this.peerConns.values()) {
        if (conn && conn.open) {
          try {
            conn.send({ type: "state", state: this.currentState });
          } catch (_) {}
        }
      }

      if (this.firebaseUrl) {
        try {
          const res = await fetch(`${this.firebaseUrl}/reindeer_rooms/${this.roomCode}/state.json`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(this.currentState)
          });
          if (res.ok) {
            this._notifyStatus("connected", "Firebase Realtime Database live");
          } else {
            this._notifyStatus("warning", "Firebase write returned HTTP " + res.status);
          }
        } catch (_) {
          this._notifyStatus("warning", "Firebase sync offline — retrying on next update");
        }
      }
    }

    destroy() {
      this.destroyed = true;
      clearInterval(this.fbPollTimer);
      clearInterval(this.cleanupTimer);
      if (this.storageHandler) {
        window.removeEventListener("storage", this.storageHandler);
      }
      if (this.bc) {
        try { this.bc.close(); } catch (_) {}
      }
      for (const conn of this.peerConns.values()) {
        try { conn.close(); } catch (_) {}
      }
      this.peerConns.clear();
      if (this.peer) {
        try { this.peer.destroy(); } catch (_) {}
      }
    }
  }

  /**
   * STUDENT SESSION
   */
  class StudentSession {
    constructor(roomCode, studentInfo, callbacks) {
      this.roomCode = String(roomCode).toUpperCase().trim();
      this.clientId = makeClientId();
      this.studentInfo = Object.assign({ name: "", teamId: "" }, studentInfo);
      this.callbacks = callbacks || {};
      this.firebaseUrl = getConfiguredFirebaseUrl();
      this.mode = this.firebaseUrl ? "firebase" : "peerjs";
      this.bc = null;
      this.peer = null;
      this.conn = null;
      this.eventSource = null;
      this.pollTimer = null;
      this.heartbeatTimer = null;
      this.storageHandler = null;
      this.lastUpdatedAt = 0;
      this.hasReceivedState = false;
      this.destroyed = false;

      this._initLocal();
      if (this.firebaseUrl) {
        this._initFirebase();
      } else {
        this._initPeerJS(0);
      }

      this.heartbeatTimer = setInterval(() => this._sendPresence(), 10000);
    }

    updateProfile(info) {
      this.studentInfo = Object.assign(this.studentInfo, info);
      this._sendPresence();
    }

    submitAnswer(questionId, answerText) {
      if (this.destroyed || !questionId) return;
      const record = {
        type: "student_answer",
        clientId: this.clientId,
        name: this.studentInfo.name || "Student",
        teamId: this.studentInfo.teamId || "",
        questionId: questionId,
        answer: String(answerText || "").trim(),
        submittedAt: Date.now()
      };

      // 1. Local BroadcastChannel + localStorage
      if (this.bc) {
        try { this.bc.postMessage(record); } catch (_) {}
      }
      try {
        const key = ANSWERS_STORAGE_PREFIX + this.roomCode;
        const existing = JSON.parse(localStorage.getItem(key) || "{}");
        existing[questionId + "::" + this.clientId] = record;
        localStorage.setItem(key, JSON.stringify(existing));
      } catch (_) {}

      // 2. PeerJS DataConnection
      if (this.conn && this.conn.open) {
        try { this.conn.send(record); } catch (_) {}
      }

      // 3. Firebase Realtime Database
      if (this.firebaseUrl) {
        fetch(`${this.firebaseUrl}/reindeer_rooms/${this.roomCode}/answers/${encodeURIComponent(questionId)}/${this.clientId}.json`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: record.name,
            teamId: record.teamId,
            answer: record.answer,
            submittedAt: record.submittedAt
          })
        }).catch(() => {});
      }
    }

    _notifyStatus(status, detail) {
      if (this.callbacks.onStatus) {
        this.callbacks.onStatus({ mode: this.mode, status, detail });
      }
    }

    _handleIncomingState(state) {
      if (!state || typeof state !== "object") return;
      if (state.updatedAt && state.updatedAt < this.lastUpdatedAt) return;
      this.lastUpdatedAt = state.updatedAt || Date.now();
      this.hasReceivedState = true;
      if (this.callbacks.onState) {
        this.callbacks.onState(state);
      }
    }

    _sendPresence() {
      if (this.destroyed) return;
      const payload = {
        type: "student_ping",
        clientId: this.clientId,
        name: this.studentInfo.name || "Student",
        teamId: this.studentInfo.teamId || "",
        seenAt: Date.now()
      };
      if (this.bc) {
        try { this.bc.postMessage(payload); } catch (_) {}
      }
      if (this.conn && this.conn.open) {
        try { this.conn.send(payload); } catch (_) {}
      }
      if (this.firebaseUrl) {
        fetch(`${this.firebaseUrl}/reindeer_rooms/${this.roomCode}/students/${this.clientId}.json`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: payload.name,
            teamId: payload.teamId,
            seenAt: Date.now()
          })
        }).catch(() => {});
      }
    }

    _initLocal() {
      try {
        const raw = localStorage.getItem(STORAGE_PREFIX + this.roomCode);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.roomCode === this.roomCode) {
            this._handleIncomingState(parsed);
            this._notifyStatus("connected", "Connected to room " + this.roomCode);
          }
        }
      } catch (_) {}

      this.storageHandler = (e) => {
        if (e.key === STORAGE_PREFIX + this.roomCode && e.newValue) {
          try {
            this._handleIncomingState(JSON.parse(e.newValue));
            this._notifyStatus("connected", "Connected to room " + this.roomCode);
          } catch (_) {}
        }
      };
      window.addEventListener("storage", this.storageHandler);

      try {
        if (typeof BroadcastChannel !== "undefined") {
          this.bc = new BroadcastChannel(STORAGE_PREFIX + this.roomCode);
          this.bc.onmessage = (ev) => {
            const msg = ev.data;
            if (msg && msg.type === "state" && msg.state) {
              this._handleIncomingState(msg.state);
              this._notifyStatus("connected", "Connected to room " + this.roomCode);
            }
          };
          this.bc.postMessage({
            type: "student_join",
            clientId: this.clientId,
            name: this.studentInfo.name || "Student",
            teamId: this.studentInfo.teamId || ""
          });
        }
      } catch (_) {}
    }

    _initFirebase() {
      this._notifyStatus("connecting", "Connecting to room " + this.roomCode + "...");
      const stateUrl = `${this.firebaseUrl}/reindeer_rooms/${this.roomCode}/state.json`;

      const fetchOnce = async () => {
        if (this.destroyed) return;
        try {
          const res = await fetch(stateUrl);
          if (!res.ok) throw new Error("HTTP " + res.status);
          const data = await res.json();
          if (data) {
            this._handleIncomingState(data);
            this._notifyStatus("connected", "Connected live via Firebase");
          } else {
            this._notifyStatus("waiting", "Room " + this.roomCode + " not started yet — waiting for teacher...");
          }
        } catch (_) {
          if (!this.hasReceivedState) {
            this._notifyStatus("warning", "Checking connection to room " + this.roomCode + "...");
          }
        }
      };

      fetchOnce();
      this._sendPresence();

      if (typeof EventSource !== "undefined") {
        try {
          this.eventSource = new EventSource(stateUrl);
          this.eventSource.addEventListener("put", (ev) => {
            try {
              const packet = JSON.parse(ev.data);
              if (packet && packet.path === "/" && packet.data) {
                this._handleIncomingState(packet.data);
                this._notifyStatus("connected", "Connected live via Firebase");
              } else {
                fetchOnce();
              }
            } catch (_) {}
          });
          this.eventSource.onerror = () => {};
        } catch (_) {}
      }

      this.pollTimer = setInterval(fetchOnce, 3000);
    }

    _initPeerJS(attempt) {
      const tries = attempt || 0;
      if (typeof window.Peer === "undefined") {
        if (tries < 12 && !this.destroyed) {
          if (!this.hasReceivedState) {
            this._notifyStatus("connecting", "Connecting to room " + this.roomCode + "...");
          }
          setTimeout(() => this._initPeerJS(tries + 1), 250);
          return;
        }
        if (!this.hasReceivedState) {
          this._notifyStatus("waiting", "Waiting for teacher in room " + this.roomCode + "...");
        }
        return;
      }
      if (!this.hasReceivedState) {
        this._notifyStatus("connecting", "Connecting to room " + this.roomCode + "...");
      }
      try {
        this.peer = new window.Peer(undefined, { debug: 0 });
        const hostId = PEER_PREFIX + this.roomCode.toLowerCase();

        const connectToHost = () => {
          if (this.destroyed || !this.peer || this.peer.destroyed) return;
          const conn = this.peer.connect(hostId, { reliable: true });
          this.conn = conn;

          conn.on("open", () => {
            if (this.destroyed) return;
            this._notifyStatus("connected", "Connected live to teacher!");
            conn.send({
              type: "student_join",
              clientId: this.clientId,
              name: this.studentInfo.name || "Student",
              teamId: this.studentInfo.teamId || ""
            });
          });

          conn.on("data", (msg) => {
            if (msg && msg.type === "state" && msg.state) {
              this._handleIncomingState(msg.state);
              this._notifyStatus("connected", "Connected live to teacher!");
            }
          });

          conn.on("close", () => {
            if (!this.destroyed && !this.hasReceivedState) {
              this._notifyStatus("waiting", "Reconnecting to teacher...");
            }
          });
        };

        this.peer.on("open", () => connectToHost());
        this.peer.on("error", () => {
          if (!this.destroyed && !this.hasReceivedState) {
            this._notifyStatus("waiting", "Waiting for teacher to start room " + this.roomCode + "...");
            setTimeout(() => {
              if (!this.destroyed && (!this.conn || !this.conn.open)) {
                connectToHost();
              }
            }, 4000);
          }
        });
      } catch (_) {}
    }

    destroy() {
      this.destroyed = true;
      clearInterval(this.pollTimer);
      clearInterval(this.heartbeatTimer);
      if (this.storageHandler) {
        window.removeEventListener("storage", this.storageHandler);
      }
      if (this.bc) {
        try {
          this.bc.postMessage({ type: "student_leave", clientId: this.clientId });
          this.bc.close();
        } catch (_) {}
      }
      if (this.eventSource) {
        try { this.eventSource.close(); } catch (_) {}
      }
      if (this.conn) {
        try { this.conn.close(); } catch (_) {}
      }
      if (this.peer) {
        try { this.peer.destroy(); } catch (_) {}
      }
    }
  }

  return {
    HostSession,
    StudentSession,
    getConfiguredFirebaseUrl,
    saveFirebaseUrl,
    normalizeFirebaseUrl
  };
})();

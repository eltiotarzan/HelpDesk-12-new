import { useState, useEffect, useRef } from "react";

const API = "http://localhost:8000/api";

// ============================================================
// HELPERS
// ============================================================
const ESTADOS = ["abierto", "en_proceso", "resuelto", "cerrado"];
const PRIORIDADES = ["baja", "media", "alta", "critica"];

const estadoColor = { abierto: "#3b82f6", en_proceso: "#f59e0b", resuelto: "#22c55e", cerrado: "#6b7280" };
const prioridadColor = { baja: "#22c55e", media: "#3b82f6", alta: "#f59e0b", critica: "#ef4444" };
const estadoLabel = { abierto: "Abierto", en_proceso: "En Proceso", resuelto: "Resuelto", cerrado: "Cerrado" };
const prioridadLabel = { baja: "Baja", media: "Media", alta: "Alta", critica: "Crítica" };

const fmtDate = (d) =>
  d ? new Date(d).toLocaleString("es-PE", { dateStyle: "short", timeStyle: "short" }) : "—";

// ============================================================
// BADGE
// ============================================================
const Badge = ({ color, label }) => (
  <span style={{
    background: color + "22", color, border: `1px solid ${color}44`,
    padding: "2px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700,
    letterSpacing: "0.5px", textTransform: "uppercase", whiteSpace: "nowrap"
  }}>{label}</span>
);

// ============================================================
// TOAST
// ============================================================
const Toast = ({ msg, tipo }) => (
  <div style={{
    position: "fixed", bottom: 20, right: 20,
    background: tipo === "warn" ? "#1c0a0a" : "#052e16",
    border: `1px solid ${tipo === "warn" ? "#ef4444" : "#22c55e"}`,
    color: tipo === "warn" ? "#ef4444" : "#22c55e",
    padding: "11px 18px", borderRadius: 10, fontSize: 13, fontWeight: 600,
    zIndex: 9999, boxShadow: "0 8px 24px rgba(0,0,0,0.6)"
  }}>{msg}</div>
);

// ============================================================
// MODAL
// ============================================================
const Modal = ({ title, onClose, children }) => (
  <div
    style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)",
      zIndex: 1000, display: "flex", alignItems: "center",
      justifyContent: "center", padding: 16
    }}
    onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
  >
    <div style={{
      background: "#0f172a", border: "1px solid #1e3a5f", borderRadius: 14,
      padding: 26, width: "100%", maxWidth: 520, maxHeight: "90vh",
      overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.7)"
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <h3 style={{ color: "#38bdf8", margin: 0, fontSize: 15, fontFamily: "monospace" }}>{title}</h3>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "#64748b", fontSize: 20, cursor: "pointer" }}>✕</button>
      </div>
      {children}
    </div>
  </div>
);

const IS = { width: "100%", background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "8px 12px", color: "#e2e8f0", fontSize: 13, boxSizing: "border-box" };
const LS = { display: "block", color: "#94a3b8", fontSize: 11, marginBottom: 4, fontWeight: 600 };

// ============================================================
// FORMULARIO TICKET
// ============================================================
const FormTicket = ({ usuarios, tecnicos, categorias, onSave, onClose, ticket }) => {
  const [f, setF] = useState(ticket || {
    titulo: "", descripcion: "", prioridad: "media",
    usuario_id: "", categoria_id: "", tecnico_id: "", estado: "abierto", solucion: ""
  });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));

  const uList = Array.isArray(usuarios) ? usuarios : [];
  const tList = Array.isArray(tecnicos) ? tecnicos : [];
  const cList = Array.isArray(categorias) ? categorias : [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div>
        <label style={LS}>Título *</label>
        <input style={IS} value={f.titulo} onChange={e => set("titulo", e.target.value)} placeholder="Describe el problema" />
      </div>
      <div>
        <label style={LS}>Descripción *</label>
        <textarea style={{ ...IS, minHeight: 72, resize: "vertical" }} value={f.descripcion} onChange={e => set("descripcion", e.target.value)} placeholder="Detalla el problema..." />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div>
          <label style={LS}>Prioridad</label>
          <select style={IS} value={f.prioridad} onChange={e => set("prioridad", e.target.value)}>
            {PRIORIDADES.map(p => <option key={p} value={p}>{prioridadLabel[p]}</option>)}
          </select>
        </div>
        <div>
          <label style={LS}>Categoría</label>
          <select style={IS} value={f.categoria_id} onChange={e => set("categoria_id", e.target.value)}>
            <option value="">Sin categoría</option>
            {cList.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div>
          <label style={LS}>Usuario *</label>
          <select style={IS} value={f.usuario_id} onChange={e => set("usuario_id", parseInt(e.target.value))}>
            <option value="">Seleccionar</option>
            {uList.map(u => <option key={u.id} value={u.id}>{u.nombre} {u.apellido} ({u.tipo})</option>)}
          </select>
        </div>
        <div>
          <label style={LS}>Técnico</label>
          <select style={IS} value={f.tecnico_id || ""} onChange={e => set("tecnico_id", e.target.value ? parseInt(e.target.value) : null)}>
            <option value="">Sin asignar</option>
            {tList.map(t => <option key={t.id} value={t.id}>{t.nombre} {t.apellido}</option>)}
          </select>
        </div>
      </div>
      {ticket && (
        <div>
          <label style={LS}>Estado</label>
          <select style={IS} value={f.estado} onChange={e => set("estado", e.target.value)}>
            {ESTADOS.map(s => <option key={s} value={s}>{estadoLabel[s]}</option>)}
          </select>
        </div>
      )}
      {f.estado === "resuelto" && (
        <div>
          <label style={LS}>Solución</label>
          <textarea style={{ ...IS, minHeight: 56, resize: "vertical" }} value={f.solucion || ""} onChange={e => set("solucion", e.target.value)} placeholder="Solución aplicada..." />
        </div>
      )}
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 4 }}>
        <button onClick={onClose} style={{ padding: "7px 16px", background: "#1e293b", border: "1px solid #334155", borderRadius: 8, color: "#94a3b8", cursor: "pointer", fontSize: 12 }}>Cancelar</button>
        <button
          onClick={() => { if (!f.titulo || !f.usuario_id) return; onSave({ ...f, id: ticket?.id }); }}
          style={{ padding: "7px 16px", background: "#0ea5e9", border: "none", borderRadius: 8, color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 700 }}
        >{ticket ? "Actualizar" : "Crear Ticket"}</button>
      </div>
    </div>
  );
};

// ============================================================
// DETALLE DE TICKET
// ============================================================
const TicketDetalle = ({ ticket, usuarios, tecnicos, categorias, historial, onClose, onCambiarEstado }) => {
  const uList = Array.isArray(usuarios) ? usuarios : [];
  const tList = Array.isArray(tecnicos) ? tecnicos : [];
  const cList = Array.isArray(categorias) ? categorias : [];

  const u = uList.find(x => x.id === ticket.usuario_id);
  const tc = tList.find(x => x.id === ticket.tecnico_id);
  const cat = cList.find(x => x.id === ticket.categoria_id);

  const [ns, setNs] = useState(ticket.estado);
  const [sol, setSol] = useState(ticket.solucion || "");
  const [tid, setTid] = useState(ticket.tecnico_id || "");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ background: "#1e293b", borderRadius: 10, padding: 14, borderLeft: `3px solid ${prioridadColor[ticket.prioridad]}` }}>
        <div style={{ display: "flex", gap: 7, marginBottom: 8, flexWrap: "wrap" }}>
          <Badge color={estadoColor[ticket.estado]} label={estadoLabel[ticket.estado]} />
          <Badge color={prioridadColor[ticket.prioridad]} label={prioridadLabel[ticket.prioridad]} />
          {cat && <Badge color="#8b5cf6" label={cat.nombre} />}
        </div>
        <p style={{ color: "#cbd5e1", fontSize: 13, margin: 0, lineHeight: 1.6 }}>{ticket.descripcion}</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div style={{ background: "#1e293b", borderRadius: 8, padding: 12 }}>
          <div style={{ color: "#64748b", fontSize: 10, fontWeight: 700, marginBottom: 3 }}>USUARIO</div>
          <div style={{ color: "#e2e8f0", fontSize: 13 }}>{u ? `${u.nombre} ${u.apellido}` : "—"}</div>
          <div style={{ color: "#64748b", fontSize: 11 }}>{u?.email} · {u?.tipo}</div>
        </div>
        <div style={{ background: "#1e293b", borderRadius: 8, padding: 12 }}>
          <div style={{ color: "#64748b", fontSize: 10, fontWeight: 700, marginBottom: 3 }}>TÉCNICO</div>
          <div style={{ color: "#e2e8f0", fontSize: 13 }}>{tc ? `${tc.nombre} ${tc.apellido}` : "Sin asignar"}</div>
          <div style={{ color: "#64748b", fontSize: 11 }}>{tc?.especialidad || ""}</div>
        </div>
      </div>

      {ticket.solucion && (
        <div style={{ background: "#052e16", border: "1px solid #166534", borderRadius: 8, padding: 12 }}>
          <div style={{ color: "#22c55e", fontSize: 10, fontWeight: 700, marginBottom: 3 }}>✓ SOLUCIÓN APLICADA</div>
          <p style={{ color: "#86efac", fontSize: 13, margin: 0 }}>{ticket.solucion}</p>
        </div>
      )}

      <div style={{ background: "#1e293b", borderRadius: 10, padding: 14 }}>
        <div style={{ color: "#64748b", fontSize: 10, fontWeight: 700, marginBottom: 10, letterSpacing: "0.5px" }}>CAMBIAR ESTADO</div>
        <div style={{ display: "flex", gap: 7, marginBottom: 10, flexWrap: "wrap" }}>
          {ESTADOS.map(s => (
            <button key={s} onClick={() => setNs(s)} style={{
              padding: "4px 12px", borderRadius: 20, fontSize: 10, fontWeight: 700, cursor: "pointer",
              background: ns === s ? estadoColor[s] + "33" : "#0f172a",
              border: `1px solid ${ns === s ? estadoColor[s] : "#334155"}`,
              color: ns === s ? estadoColor[s] : "#64748b"
            }}>{estadoLabel[s]}</button>
          ))}
        </div>
        {ns === "resuelto" && (
          <textarea style={{ ...IS, minHeight: 56, resize: "vertical", marginBottom: 8 }} value={sol} onChange={e => setSol(e.target.value)} placeholder="Describe la solución..." />
        )}
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <select style={{ ...IS, flex: 1 }} value={tid} onChange={e => setTid(e.target.value ? parseInt(e.target.value) : null)}>
            <option value="">Sin técnico</option>
            {tList.map(t => <option key={t.id} value={t.id}>{t.nombre} {t.apellido}</option>)}
          </select>
          <button
            onClick={() => onCambiarEstado(ticket.id, ns, sol, tid)}
            style={{ padding: "7px 14px", background: "#0ea5e9", border: "none", borderRadius: 8, color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 700, whiteSpace: "nowrap" }}
          >Guardar</button>
        </div>
      </div>

      {historial.length > 0 && (
        <div>
          <div style={{ color: "#64748b", fontSize: 10, fontWeight: 700, marginBottom: 8, letterSpacing: "0.5px" }}>HISTORIAL</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {historial.map((h, i) => (
              <div key={i} style={{ paddingLeft: 10, borderLeft: "2px solid #1e3a5f" }}>
                <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                  {h.estado_ant && <Badge color={estadoColor[h.estado_ant] || "#64748b"} label={estadoLabel[h.estado_ant] || h.estado_ant} />}
                  <span style={{ color: "#475569", fontSize: 10 }}>→</span>
                  <Badge color={estadoColor[h.estado_nvo] || "#64748b"} label={estadoLabel[h.estado_nvo] || h.estado_nvo} />
                </div>
                {h.comentario && <p style={{ color: "#64748b", fontSize: 11, margin: "3px 0 0" }}>{h.comentario}</p>}
                <div style={{ color: "#334155", fontSize: 10, marginTop: 2 }}>{h.usuario} · {fmtDate(h.fecha)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================
// SECCIÓN USUARIOS
// ============================================================
const SeccionUsuarios = ({ usuarios, setUsuarios, showToast }) => {
  const uList = Array.isArray(usuarios) ? usuarios : [];
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ nombre: "", apellido: "", email: "", telefono: "", tipo: "cliente", activo: true });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const guardar = async () => {
    if (!form.nombre || !form.email) return;
    try {
      const res = await fetch(`${API}/usuarios`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) {
        const errorMessage = data?.errors ? Object.values(data.errors).flat().join(', ') : (data?.message || 'Error al registrar usuario');
        throw new Error(errorMessage);
      }
      setUsuarios(u => [...(Array.isArray(u) ? u : []), data]);
      setForm({ nombre: "", apellido: "", email: "", telefono: "", tipo: "cliente", activo: true });
      setModal(false);
      showToast("✓ Usuario registrado");
    } catch (error) {
      showToast(error.message || "Error al registrar usuario", "warn");
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ color: "#38bdf8", margin: 0, fontSize: 18 }}>Usuarios</h2>
        <button onClick={() => setModal(true)} style={{ padding: "8px 18px", background: "#0ea5e9", border: "none", borderRadius: 8, color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 700 }}>+ Nuevo Usuario</button>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#1e293b" }}>
              {["ID", "Nombre", "Email", "Teléfono", "Tipo", "Estado"].map(h => (
                <th key={h} style={{ padding: "10px 14px", textAlign: "left", color: "#64748b", fontSize: 11, fontWeight: 700, letterSpacing: "0.5px", whiteSpace: "nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {uList.map(u => (
              <tr key={u.id} style={{ borderBottom: "1px solid #1e293b" }}>
                <td style={{ padding: "10px 14px", color: "#64748b", fontSize: 12 }}>#{u.id}</td>
                <td style={{ padding: "10px 14px", color: "#e2e8f0", fontSize: 13 }}>{u.nombre} {u.apellido}</td>
                <td style={{ padding: "10px 14px", color: "#94a3b8", fontSize: 12 }}>{u.email}</td>
                <td style={{ padding: "10px 14px", color: "#94a3b8", fontSize: 12 }}>{u.telefono || "—"}</td>
                <td style={{ padding: "10px 14px" }}><Badge color={u.tipo === "empleado" ? "#8b5cf6" : "#0ea5e9"} label={u.tipo} /></td>
                <td style={{ padding: "10px 14px" }}><Badge color={u.activo ? "#22c55e" : "#ef4444"} label={u.activo ? "Activo" : "Inactivo"} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title="Registrar Usuario" onClose={() => setModal(false)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div><label style={LS}>Nombre *</label><input style={IS} value={form.nombre} onChange={e => set("nombre", e.target.value)} /></div>
              <div><label style={LS}>Apellido</label><input style={IS} value={form.apellido} onChange={e => set("apellido", e.target.value)} /></div>
            </div>
            <div><label style={LS}>Email *</label><input style={IS} type="email" value={form.email} onChange={e => set("email", e.target.value)} /></div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div><label style={LS}>Teléfono</label><input style={IS} value={form.telefono} onChange={e => set("telefono", e.target.value)} /></div>
              <div>
                <label style={LS}>Tipo</label>
                <select style={IS} value={form.tipo} onChange={e => set("tipo", e.target.value)}>
                  <option value="cliente">Cliente</option>
                  <option value="empleado">Empleado</option>
                </select>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button onClick={() => setModal(false)} style={{ padding: "8px 18px", background: "#1e293b", border: "1px solid #334155", borderRadius: 8, color: "#94a3b8", cursor: "pointer", fontSize: 13 }}>Cancelar</button>
              <button onClick={guardar} style={{ padding: "8px 18px", background: "#0ea5e9", border: "none", borderRadius: 8, color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 700 }}>Registrar</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ============================================================
// SECCIÓN TÉCNICOS
// ============================================================
const SeccionTecnicos = ({ tecnicos, tickets }) => {
  const tList = Array.isArray(tecnicos) ? tecnicos : [];
  const tkList = Array.isArray(tickets) ? tickets : [];

  return (
    <div>
      <h2 style={{ color: "#38bdf8", marginBottom: 20, fontSize: 18 }}>Equipo Técnico</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 16 }}>
        {tList.map(t => {
          const mis = tkList.filter(tk => tk.tecnico_id === t.id);
          return (
            <div key={t.id} style={{ background: "#1e293b", borderRadius: 12, padding: 18, border: "1px solid #263a52" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#0ea5e933", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🧑‍💻</div>
                <div>
                  <div style={{ color: "#e2e8f0", fontWeight: 700, fontSize: 14 }}>{t.nombre} {t.apellido}</div>
                  <div style={{ color: "#64748b", fontSize: 11 }}>{t.especialidad}</div>
                </div>
              </div>
              <div style={{ color: "#64748b", fontSize: 11, marginBottom: 10 }}>{t.email}</div>
              <div style={{ display: "flex", gap: 8 }}>
                {[
                  { l: "Total", n: mis.length, c: "#38bdf8" },
                  { l: "En proceso", n: mis.filter(x => x.estado === "en_proceso").length, c: "#f59e0b" },
                  { l: "Resueltos", n: mis.filter(x => x.estado === "resuelto").length, c: "#22c55e" },
                ].map(s => (
                  <div key={s.l} style={{ background: "#0f172a", borderRadius: 8, padding: "6px 10px", textAlign: "center", flex: 1 }}>
                    <div style={{ color: s.c, fontSize: 16, fontWeight: 900 }}>{s.n}</div>
                    <div style={{ color: "#334155", fontSize: 9 }}>{s.l}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================
// SECCIÓN REPORTES
// ============================================================
const SeccionReportes = ({ tickets, tecnicos, auditoria }) => {
  const tkList = Array.isArray(tickets) ? tickets : [];
  const tList = Array.isArray(tecnicos) ? tecnicos : [];
  const total = tkList.length;
  const porEstado = ESTADOS.reduce((a, e) => ({ ...a, [e]: tkList.filter(t => t.estado === e).length }), {});
  const porPrio = PRIORIDADES.reduce((a, p) => ({ ...a, [p]: tkList.filter(t => t.prioridad === p).length }), {});

  return (
    <div>
      <h2 style={{ color: "#38bdf8", marginBottom: 20, fontSize: 18 }}>Reportes & Auditoría</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))", gap: 14, marginBottom: 28 }}>
        {[
          { l: "Total", n: total, c: "#38bdf8" },
          { l: "Abiertos", n: porEstado.abierto, c: "#3b82f6" },
          { l: "En Proceso", n: porEstado.en_proceso, c: "#f59e0b" },
          { l: "Resueltos", n: porEstado.resuelto, c: "#22c55e" },
          { l: "Cerrados", n: porEstado.cerrado, c: "#6b7280" },
          { l: "Críticos", n: porPrio.critica, c: "#ef4444" },
        ].map(({ l, n, c }) => (
          <div key={l} style={{ background: "#1e293b", borderRadius: 12, padding: "18px 16px", textAlign: "center", border: `1px solid ${c}33` }}>
            <div style={{ color: c, fontSize: 30, fontWeight: 900, fontFamily: "monospace" }}>{n}</div>
            <div style={{ color: "#64748b", fontSize: 12, marginTop: 4 }}>{l}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div style={{ background: "#1e293b", borderRadius: 12, padding: 18 }}>
          <div style={{ color: "#64748b", fontSize: 11, fontWeight: 700, marginBottom: 14, letterSpacing: "0.5px" }}>TICKETS POR PRIORIDAD</div>
          {PRIORIDADES.map(p => (
            <div key={p} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ color: "#94a3b8", fontSize: 12 }}>{prioridadLabel[p]}</span>
                <span style={{ color: prioridadColor[p], fontSize: 12, fontWeight: 700 }}>{porPrio[p]}</span>
              </div>
              <div style={{ height: 6, background: "#0f172a", borderRadius: 4, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${total ? porPrio[p] / total * 100 : 0}%`, background: prioridadColor[p], borderRadius: 4 }} />
              </div>
            </div>
          ))}
        </div>

        <div style={{ background: "#1e293b", borderRadius: 12, padding: 18 }}>
          <div style={{ color: "#64748b", fontSize: 11, fontWeight: 700, marginBottom: 14, letterSpacing: "0.5px" }}>RENDIMIENTO POR TÉCNICO</div>
          {tList.map(t => {
            const mis = tkList.filter(tk => tk.tecnico_id === t.id);
            const res = mis.filter(tk => tk.estado === "resuelto" || tk.estado === "cerrado").length;
            const pct = mis.length ? Math.round(res / mis.length * 100) : 0;
            return (
              <div key={t.id} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ color: "#94a3b8", fontSize: 12 }}>{t.nombre} {t.apellido}</span>
                  <span style={{ color: "#22c55e", fontSize: 12, fontWeight: 700 }}>{pct}%</span>
                </div>
                <div style={{ height: 6, background: "#0f172a", borderRadius: 4, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${pct}%`, background: "linear-gradient(90deg,#0ea5e9,#22c55e)", borderRadius: 4 }} />
                </div>
                <div style={{ color: "#334155", fontSize: 10, marginTop: 2 }}>{mis.length} tickets · {res} resueltos</div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ background: "#1e293b", borderRadius: 12, padding: 18, marginTop: 20 }}>
        <div style={{ color: "#64748b", fontSize: 11, fontWeight: 700, marginBottom: 14, letterSpacing: "0.5px" }}>AUDITORÍA DE OPERACIONES</div>
        {auditoria.length === 0 && (
          <div style={{ color: "#334155", fontSize: 12, textAlign: "center", padding: 20 }}>
            Aún no hay entradas. Crea, edita o elimina tickets para registrar operaciones.
          </div>
        )}
        {[...auditoria].reverse().slice(0, 15).map((a, i) => (
          <div key={i} style={{ display: "flex", gap: 10, alignItems: "center", padding: "6px 0", borderBottom: "1px solid #0f172a" }}>
            <Badge color={a.accion === "INSERT" ? "#22c55e" : a.accion === "UPDATE" ? "#f59e0b" : "#ef4444"} label={a.accion} />
            <span style={{ color: "#94a3b8", fontSize: 11, flex: 1 }}>Ticket #{a.ticket_id} — {a.descripcion}</span>
            <span style={{ color: "#334155", fontSize: 10, whiteSpace: "nowrap" }}>{fmtDate(a.fecha)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================
export default function HelpDesk() {
  const [tickets, setTickets] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [tecnicos, setTecnicos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);

  const [seccion, setSeccion] = useState("tickets");
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [filtroPrio, setFiltroPrio] = useState("todos");
  const [busqueda, setBusqueda] = useState("");
  const [modalNuevo, setModalNuevo] = useState(false);
  const [modalDetalle, setModalDetalle] = useState(null);
  const [modalEditar, setModalEditar] = useState(null);
  const [auditoria, setAuditoria] = useState([]);
  const [historial, setHistorial] = useState({});
  const [toast, setToast] = useState(null);

  const showToast = (msg, tipo = "ok") => {
    setToast({ msg, tipo });
    setTimeout(() => setToast(null), 3000);
  };

  // ---- Cargar datos del backend ----
  useEffect(() => {
    const headers = { "Accept": "application/json" };
    Promise.all([
      fetch(`${API}/tickets`, { headers }).then(r => r.json()),
      fetch(`${API}/usuarios`, { headers }).then(r => r.json()),
      fetch(`${API}/tecnicos`, { headers }).then(r => r.json()),
      fetch(`${API}/categorias`, { headers }).then(r => r.json()),
    ]).then(([tk, us, tc, ca]) => {
      // Soporta respuesta paginada { data: [...] } o array directo
      setTickets(Array.isArray(tk) ? tk : (tk.data || []));
      setUsuarios(Array.isArray(us) ? us : (us.data || []));
      setTecnicos(Array.isArray(tc) ? tc : (tc.data || []));
      setCategorias(Array.isArray(ca) ? ca : (ca.data || []));
      setLoading(false);
    }).catch(() => {
      showToast("No se pudo conectar al backend", "warn");
      setLoading(false);
    });
  }, []);

  const ticketsFiltrados = (Array.isArray(tickets) ? tickets : []).filter(t => {
    if (filtroEstado !== "todos" && t.estado !== filtroEstado) return false;
    if (filtroPrio !== "todos" && t.prioridad !== filtroPrio) return false;
    if (busqueda && !t.titulo.toLowerCase().includes(busqueda.toLowerCase()) &&
      !t.descripcion.toLowerCase().includes(busqueda.toLowerCase())) return false;
    return true;
  });

  const crearTicket = async (form) => {
    try {
      const res = await fetch(`${API}/tickets`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(form)
      });
      const nuevo = await res.json();
      setTickets(t => [...t, nuevo]);
      setAuditoria(a => [...a, { ticket_id: nuevo.id, accion: "INSERT", descripcion: `Ticket creado: "${form.titulo}"`, fecha: new Date().toISOString() }]);
      setModalNuevo(false);
      showToast("✓ Ticket creado");
    } catch {
      showToast("Error al crear ticket", "warn");
    }
  };

  const editarTicket = async (form) => {
    try {
      const res = await fetch(`${API}/tickets/${form.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(form)
      });
      const actualizado = await res.json();
      setTickets(t => t.map(x => x.id === form.id ? actualizado : x));
      setAuditoria(a => [...a, { ticket_id: form.id, accion: "UPDATE", descripcion: "Ticket actualizado", fecha: new Date().toISOString() }]);
      setModalEditar(null);
      showToast("✓ Ticket actualizado");
    } catch {
      showToast("Error al actualizar", "warn");
    }
  };

  const eliminarTicket = async (id) => {
    try {
      const res = await fetch(`${API}/tickets/${id}`, {
        method: "DELETE",
        headers: { "Accept": "application/json" }
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || data?.error || `Error ${res.status}`);
      }

      const t = tickets.find(x => x.id === id);
      setAuditoria(a => [...a, { ticket_id: id, accion: "DELETE", descripcion: `Eliminado: "${t?.titulo}"`, fecha: new Date().toISOString() }]);
      setTickets(t => t.filter(x => x.id !== id));
      setModalDetalle(current => current?.id === id ? null : current);
      setModalEditar(current => current?.id === id ? null : current);
      setHistorial(h => {
        const copy = { ...h };
        delete copy[id];
        return copy;
      });
      showToast("Ticket eliminado", "warn");
    } catch (error) {
      showToast(`Error al eliminar: ${error.message}`, "warn");
    }
  };

  const cambiarEstado = async (ticketId, nuevoEstado, solucion, tecnicoId) => {
    try {
      const ant = tickets.find(t => t.id === ticketId)?.estado;
      const res = await fetch(`${API}/tickets/${ticketId}/estado`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ estado: nuevoEstado, solucion, tecnico_id: tecnicoId, usuario: "Sistema" })
      });
      const data = await res.json();
      const actualizado = data.ticket || data;
      setTickets(t => t.map(x => x.id === ticketId ? { ...x, ...actualizado } : x));
      setHistorial(h => ({
        ...h,
        [ticketId]: [...(h[ticketId] || []), {
          estado_ant: ant, estado_nvo: nuevoEstado,
          comentario: solucion || `Cambiado a ${estadoLabel[nuevoEstado]}`,
          usuario: "Sistema", fecha: new Date().toISOString()
        }]
      }));
      setAuditoria(a => [...a, { ticket_id: ticketId, accion: "UPDATE", descripcion: `Estado → ${nuevoEstado}`, fecha: new Date().toISOString() }]);
      if (modalDetalle?.id === ticketId) setModalDetalle(x => ({ ...x, estado: nuevoEstado, solucion: nuevoEstado === "resuelto" ? solucion : x.solucion }));
      showToast(`✓ Estado: ${estadoLabel[nuevoEstado]}`);
    } catch {
      showToast("Error al cambiar estado", "warn");
    }
  };

  const stats = ESTADOS.reduce((a, e) => ({
    ...a, [e]: (Array.isArray(tickets) ? tickets : []).filter(t => t.estado === e).length
  }), {});

  if (loading) return (
    <div style={{ minHeight: "100vh", background: "#050e1a", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
      <div style={{ width: 40, height: 40, border: "3px solid #1e3a5f", borderTop: "3px solid #38bdf8", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
      <div style={{ color: "#64748b", fontSize: 14 }}>Conectando con el backend...</div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#050e1a", color: "#e2e8f0", fontFamily: "'Segoe UI',system-ui,sans-serif" }}>
      {/* HEADER */}
      <div style={{ background: "#0a1628", borderBottom: "1px solid #1e3a5f", padding: "0 24px", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", display: "flex", alignItems: "center", gap: 16, height: 56, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9, marginRight: 8 }}>
            <span style={{ fontSize: 20 }}>🎫</span>
            <div>
              <div style={{ color: "#38bdf8", fontWeight: 900, fontSize: 14, fontFamily: "monospace" }}>HELP DESK</div>
              <div style={{ color: "#1e3a5f", fontSize: 9, letterSpacing: "2px" }}>SOPORTE TÉCNICO</div>
            </div>
          </div>
          {[
            { id: "tickets", l: "Tickets", ic: "🎫" },
            { id: "usuarios", l: "Usuarios", ic: "👤" },
            { id: "tecnicos", l: "Técnicos", ic: "🧑‍💻" },
            { id: "reportes", l: "Reportes", ic: "📊" },
          ].map(s => (
            <button key={s.id} onClick={() => setSeccion(s.id)} style={{
              padding: "6px 12px", background: "none", border: "none",
              borderBottom: `2px solid ${seccion === s.id ? "#38bdf8" : "transparent"}`,
              color: seccion === s.id ? "#38bdf8" : "#64748b",
              cursor: "pointer", fontSize: 12, fontWeight: seccion === s.id ? 700 : 400,
              display: "flex", alignItems: "center", gap: 5
            }}>
              <span>{s.ic}</span>{s.l}
            </button>
          ))}
          <div style={{ marginLeft: "auto", display: "flex", gap: 16 }}>
            {Object.entries(stats).map(([e, n]) => (
              <div key={e} style={{ textAlign: "center" }}>
                <div style={{ color: estadoColor[e], fontSize: 18, fontWeight: 900, fontFamily: "monospace", lineHeight: 1 }}>{n}</div>
                <div style={{ color: "#334155", fontSize: 8, letterSpacing: "0.5px" }}>{estadoLabel[e].toUpperCase()}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CONTENIDO */}
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "24px 20px" }}>

        {/* TICKETS */}
        {seccion === "tickets" && (
          <div>
            <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 20, flexWrap: "wrap" }}>
              <h2 style={{ color: "#38bdf8", margin: 0, fontSize: 17 }}>Tickets de Soporte</h2>
              <div style={{ flex: 1 }} />
              <input value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="🔍 Buscar..." style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "6px 12px", color: "#e2e8f0", fontSize: 12, width: 180 }} />
              <select value={filtroEstado} onChange={e => setFiltroEstado(e.target.value)} style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "6px 12px", color: "#e2e8f0", fontSize: 12 }}>
                <option value="todos">Todos los estados</option>
                {ESTADOS.map(e => <option key={e} value={e}>{estadoLabel[e]}</option>)}
              </select>
              <select value={filtroPrio} onChange={e => setFiltroPrio(e.target.value)} style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "6px 12px", color: "#e2e8f0", fontSize: 12 }}>
                <option value="todos">Todas las prioridades</option>
                {PRIORIDADES.map(p => <option key={p} value={p}>{prioridadLabel[p]}</option>)}
              </select>
              <button onClick={() => setModalNuevo(true)} style={{ padding: "7px 16px", background: "#0ea5e9", border: "none", borderRadius: 8, color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 700, whiteSpace: "nowrap" }}>+ Nuevo Ticket</button>
            </div>

            {ticketsFiltrados.length === 0 && (
              <div style={{ textAlign: "center", padding: 60, color: "#334155" }}>
                <div style={{ fontSize: 36, marginBottom: 10 }}>🎫</div>
                <div>No hay tickets que coincidan</div>
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {ticketsFiltrados.map(t => {
                const u = usuarios.find(x => x.id === t.usuario_id);
                const tc = tecnicos.find(x => x.id === t.tecnico_id);
                const cat = categorias.find(x => x.id === t.categoria_id);
                return (
                  <div key={t.id}
                    style={{ background: "#0a1628", border: "1px solid #1e3a5f", borderLeft: `3px solid ${prioridadColor[t.prioridad]}`, borderRadius: 10, padding: "12px 16px", display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", cursor: "pointer" }}
                    onClick={() => setModalDetalle(t)}
                  >
                    <div style={{ color: "#334155", fontSize: 11, fontFamily: "monospace", minWidth: 30 }}>#{t.id}</div>
                    <div style={{ flex: 1, minWidth: 140 }}>
                      <div style={{ color: "#e2e8f0", fontWeight: 600, fontSize: 13, marginBottom: 2 }}>{t.titulo}</div>
                      <div style={{ color: "#64748b", fontSize: 11, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 320 }}>{t.descripcion}</div>
                    </div>
                    <div style={{ display: "flex", gap: 5, flexWrap: "wrap", alignItems: "center" }}>
                      <Badge color={estadoColor[t.estado]} label={estadoLabel[t.estado]} />
                      <Badge color={prioridadColor[t.prioridad]} label={prioridadLabel[t.prioridad]} />
                      {cat && <Badge color="#8b5cf6" label={cat.nombre} />}
                    </div>
                    <div style={{ minWidth: 120, textAlign: "right" }}>
                      <div style={{ color: "#94a3b8", fontSize: 11 }}>{u ? `${u.nombre} ${u.apellido} (${u.tipo})` : "—"}</div>
                      <div style={{ color: "#334155", fontSize: 10 }}>{tc ? `↳ ${tc.nombre}` : "Sin técnico"}</div>
                    </div>
                    <div style={{ color: "#334155", fontSize: 10, whiteSpace: "nowrap" }}>{fmtDate(t.created_at)}</div>
                    <div style={{ display: "flex", gap: 5 }} onClick={e => e.stopPropagation()}>
                      <button onClick={() => setModalEditar(t)} style={{ padding: "4px 9px", background: "#1e293b", border: "1px solid #334155", borderRadius: 6, color: "#94a3b8", cursor: "pointer", fontSize: 10 }}>✏️</button>
                      <button onClick={() => eliminarTicket(t.id)} style={{ padding: "4px 9px", background: "#1e293b", border: "1px solid #ef444433", borderRadius: 6, color: "#ef4444", cursor: "pointer", fontSize: 10 }}>🗑</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {seccion === "usuarios" && <SeccionUsuarios usuarios={usuarios} setUsuarios={setUsuarios} showToast={showToast} />}
        {seccion === "tecnicos" && <SeccionTecnicos tecnicos={tecnicos} tickets={tickets} />}
        {seccion === "reportes" && <SeccionReportes tickets={tickets} tecnicos={tecnicos} auditoria={auditoria} />}
      </div>

      {/* MODALES */}
      {modalNuevo && (
        <Modal title="Crear Nuevo Ticket" onClose={() => setModalNuevo(false)}>
          <FormTicket usuarios={usuarios} tecnicos={tecnicos} categorias={categorias} onSave={crearTicket} onClose={() => setModalNuevo(false)} />
        </Modal>
      )}
      {modalEditar && (
        <Modal title={`Editar Ticket #${modalEditar.id}`} onClose={() => setModalEditar(null)}>
          <FormTicket ticket={modalEditar} usuarios={usuarios} tecnicos={tecnicos} categorias={categorias} onSave={editarTicket} onClose={() => setModalEditar(null)} />
        </Modal>
      )}
      {modalDetalle && (
        <Modal title={`Ticket #${modalDetalle.id} — ${modalDetalle.titulo}`} onClose={() => setModalDetalle(null)}>
          <TicketDetalle
            ticket={tickets.find(t => t.id === modalDetalle.id) || modalDetalle}
            usuarios={usuarios} tecnicos={tecnicos} categorias={categorias}
            historial={historial[modalDetalle.id] || []}
            onClose={() => setModalDetalle(null)}
            onCambiarEstado={cambiarEstado}
          />
        </Modal>
      )}

      {toast && <Toast msg={toast.msg} tipo={toast.tipo} />}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg) } }
        * { scrollbar-width: thin; scrollbar-color: #1e3a5f #0a1628; }
        input:focus, textarea:focus, select:focus { outline: 1px solid #38bdf8; }
      `}</style>
    </div>
  );
}

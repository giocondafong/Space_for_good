import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { matching, notifications } from '../lib/api.js';

export default function Dashboard() {
  const [matches, setMatches]     = useState([]);
  const [unread, setUnread]       = useState(0);
  const [loading, setLoading]     = useState(true);
  const [user, setUser]           = useState(null);

  useEffect(() => {
    init();
  }, []);

  async function init() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { window.location.href = '/'; return; }
    setUser(session.user);
    await Promise.all([loadMatches(), loadUnread(session.user.id)]);
    setLoading(false);
  }

  async function loadMatches() {
    try {
      const result = await matching.search({
        projectDescription: 'biomarcadores oncología diagnóstico molecular',
        limit: 5,
      });
      setMatches(result.matches || []);
    } catch { setMatches([]); }
  }

  async function loadUnread(userId) {
    try {
      const result = await notifications.unreadCount(userId);
      setUnread(result.count || 0);
    } catch { setUnread(0); }
  }

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', background:'var(--bg)' }}>
      <div style={{ textAlign:'center' }}>
        <div className="logo" style={{ fontSize:24, marginBottom:8 }}>VIOKO</div>
        <div style={{ fontSize:13, color:'var(--text-light)' }}>Cargando...</div>
      </div>
    </div>
  );

  return (
    <div style={{ display:'flex', height:'100vh', overflow:'hidden' }}>
      {/* Sidebar */}
      <aside style={{ width:220, background:'var(--white)', borderRight:'1px solid var(--border)', display:'flex', flexDirection:'column', flexShrink:0 }}>
        <div className="logo" style={{ padding:'18px 20px 14px', fontSize:20, borderBottom:'1px solid var(--border)' }}>VIOKO</div>
        <nav style={{ padding:10, flex:1 }}>
          {[
            { to:'/dashboard',    label:'Dashboard',           icon:'⊞' },
            { to:'/search',       label:'Buscar profesionales', icon:'⌕' },
            { to:'/matching',     label:'Mis matches',          icon:'✦' },
            { to:'/messages',     label:`Mensajes ${unread > 0 ? `(${unread})` : ''}`, icon:'✉' },
            { to:'/payments',     label:'Pagos',                icon:'◈' },
            { to:'/analytics',   label:'Analytics',            icon:'◫' },
            { to:'/tech-transfer',label:'Tech Transfer',        icon:'⟳' },
            { to:'/investors',    label:'Inversionistas',       icon:'◆' },
            { to:'/institutions', label:'Instituciones',        icon:'◉' },
            { to:'/community',    label:'Comunidad',            icon:'⬡' },
            { to:'/leadership',   label:'Liderazgo',            icon:'◈' },
            { to:'/settings',     label:'Configuración',        icon:'⚙' },
          ].map(({ to, label, icon }) => (
            <Link key={to} to={to} style={{
              display:'flex', alignItems:'center', gap:8, padding:'8px 10px',
              borderRadius:8, fontSize:12, color:'var(--text-mid)',
              textDecoration:'none', marginBottom:2, transition:'all .12s',
            }}
              onMouseEnter={e => { e.currentTarget.style.background='var(--navy-light)'; e.currentTarget.style.color='var(--navy-mid)'; }}
              onMouseLeave={e => { e.currentTarget.style.background=''; e.currentTarget.style.color='var(--text-mid)'; }}>
              <span style={{ fontSize:14 }}>{icon}</span> {label}
            </Link>
          ))}
        </nav>
        <div style={{ padding:'10px 16px', borderTop:'1px solid var(--border)', fontSize:11, color:'var(--text-light)' }}>
          {user?.email}
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex:1, overflow:'auto', background:'var(--bg)' }}>
        <div style={{ background:'var(--white)', borderBottom:'1px solid var(--border)', padding:'12px 20px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ fontSize:14, fontWeight:600, color:'var(--text-dark)' }}>Dashboard</div>
          <Link to="/search">
            <button style={{ padding:'7px 14px', border:'none', borderRadius:8, background:'var(--navy)', color:'white', fontSize:12, fontWeight:700, cursor:'pointer' }}>
              + Nuevo proyecto
            </button>
          </Link>
        </div>

        <div style={{ padding:20 }}>
          {/* Metrics */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginBottom:16 }}>
            {[
              { val: matches.length, label: 'Matches IA hoy' },
              { val: matches.length > 0 ? Math.round(matches[0]?.final_score * 100) + '%' : '—', label: 'Top match score' },
              { val: 3,  label: 'Proyectos activos' },
              { val: unread, label: 'Mensajes nuevos' },
            ].map(({ val, label }) => (
              <div key={label} style={{ background:'var(--bg)', borderRadius:8, padding:12 }}>
                <div style={{ fontSize:22, fontWeight:700, color:'var(--text-dark)' }}>{val}</div>
                <div style={{ fontSize:10, color:'var(--text-light)', marginTop:2 }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Matches */}
          <div style={{ background:'var(--white)', borderRadius:12, border:'1px solid var(--border)', padding:14 }}>
            <div style={{ fontSize:12, fontWeight:600, color:'var(--text-dark)', marginBottom:10 }}>Top matches IA</div>
            {matches.length === 0 ? (
              <div style={{ fontSize:12, color:'var(--text-light)', textAlign:'center', padding:'20px 0' }}>
                Crea tu primer proyecto para ver matches IA
              </div>
            ) : matches.map((m, i) => (
              <div key={i} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 0', borderBottom: i < matches.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <div style={{ width:32, height:32, borderRadius:'50%', background:'var(--navy-light)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:700, color:'var(--navy)', flexShrink:0 }}>
                  {(m.name || 'P')[0]}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:12, fontWeight:600, color:'var(--text-dark)' }}>{m.name || 'Profesional'}</div>
                  <div style={{ fontSize:10, color:'var(--text-light)' }}>{m.specialty} · {m.degree}</div>
                </div>
                <div style={{ fontSize:11, fontWeight:700, color:'var(--navy-mid)', background:'var(--navy-light)', padding:'2px 8px', borderRadius:99 }}>
                  {Math.round((m.final_score || 0) * 100)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

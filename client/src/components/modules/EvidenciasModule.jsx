import React, { useState, useEffect } from 'react';
import { api, resolveFileUrl } from '../../services/api';
import { useToast } from '../ui/ToastContext';
import { 
  Plus, 
  Upload, 
  FileText, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Filter, 
  RefreshCw,
  Send,
  Eye,
  Check,
  Edit3,
  Trash2,
  Download
} from 'lucide-react';
import { getRoleEmoji } from '../../utils/roleIdentity';

export default function EvidenciasModule({ user }) {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [evidencias, setEvidencias] = useState([]);
  const [filtroEstado, setFiltroEstado] = useState('PUBLICADA');
  const [statusMsg, setStatusMsg] = useState('');

  // Modales
  const [crearModalOpen, setCrearModalOpen] = useState(false);
  const [editarEvidenciaModalOpen, setEditarEvidenciaModalOpen] = useState(false);
  const [entregarModalOpen, setEntregarModalOpen] = useState(false);
  const [editingEntregaId, setEditingEntregaId] = useState(null);
  const [calificarModalOpen, setCalificarModalOpen] = useState(false);
  const [previewEntrega, setPreviewEntrega] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState('');

  const getUploadOrigin = (url = '') => {
    if (!url) return { label: 'Sin archivo', type: 'none' };
    if (url.startsWith('/uploads')) return { label: 'Equipo Local', type: 'local' };
    if (/drive\.google\.com|docs\.google\.com/i.test(url)) return { label: 'Google Drive', type: 'gdrive' };
    if (/github\.com/i.test(url)) return { label: 'GitHub', type: 'github' };
    if (/onedrive|1drv\.ms|sharepoint/i.test(url)) return { label: 'OneDrive', type: 'onedrive' };
    return { label: 'Enlace Web', type: 'web' };
  };

  const getGoogleDriveEmbedUrl = (url = '') => {
    const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (match) return `https://drive.google.com/file/d/${match[1]}/preview`;
    return url.replace('/view', '/preview').replace('/edit', '/preview');
  };

  const handleOpenPreview = async (ent) => {
    setPreviewEntrega(ent);
    setPreviewData(null);
    setPreviewError('');
    const url = ent?.archivo_url || '';
    const nombre = ent?.archivo_nombre || '';
    if (url.startsWith('/uploads/evidencias/') && /\.(docx|txt|md|csv|json|log)$/i.test(nombre || url)) {
      setPreviewLoading(true);
      try {
        const res = await api.evidencias.previewArchivo(url, ent?.id_entrega);
        setPreviewData(res);
      } catch (_) {
        setPreviewData(null);
        setPreviewError('');
      } finally {
        setPreviewLoading(false);
      }
    }
  };

  // Estados seleccionados
  const [selectedEvidencia, setSelectedEvidencia] = useState(null);
  const [selectedEntrega, setSelectedEntrega] = useState(null);

  // Formularios
  const [crearForm, setCrearForm] = useState({
    nombre: '',
    descripcion: '',
    instrucciones: '',
    porcentaje: 30,
    fecha_limite: '',
    id_rap: 1
  });

  const [entregarForm, setEntregarForm] = useState({
    archivo_nombre: '',
    archivo_url: '',
    archivo_base64: '',
    comentario_aprendiz: ''
  });

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      alert('El archivo supera el límite de 10 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setEntregarForm(prev => ({
        ...prev,
        archivo_nombre: file.name,
        archivo_base64: reader.result
      }));
    };
    reader.readAsDataURL(file);
  };

  const [calificarForm, setCalificarForm] = useState({
    calificacion: 4.5,
    retroalimentacion: '',
    estado: 'APROBADA'
  });

  const loadEvidencias = async () => {
    try {
      setLoading(true);
      const res = await api.evidencias.getPorCurso(1, '');
      setEvidencias(Array.isArray(res) ? res : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvidencias();
  }, []);

  // Clasificar evidencias y filtrar sus entregas para que cada pestaña cumpla exactamente su función
  const clasificarEvidencias = () => {
    const publicadas = [];
    const entregadas = [];
    const noAprobadas = [];
    const aprobadas = [];
    const correccion = [];

    evidencias.forEach((ev) => {
      const todasEntregas = ev.entregas || [];
      if (todasEntregas.length === 0) {
        publicadas.push({ ...ev, entregas: [] });
        return;
      }

      const entPendientes = todasEntregas.filter((e) => e.estado === 'ENTREGADA' || e.estado === 'EN_REVISION' || e.estado === 'PUBLICADA');
      const entAprobadas = todasEntregas.filter((e) => e.estado === 'APROBADA');
      const entNoAprobadas = todasEntregas.filter((e) => e.estado === 'NO_APROBADA');
      const entCorreccion = todasEntregas.filter((e) => e.estado === 'REQUIERE_CORRECCION');

      if (entPendientes.length > 0) entregadas.push({ ...ev, entregas: entPendientes });
      if (entAprobadas.length > 0) aprobadas.push({ ...ev, entregas: entAprobadas });
      if (entNoAprobadas.length > 0) noAprobadas.push({ ...ev, entregas: entNoAprobadas });
      if (entCorreccion.length > 0) correccion.push({ ...ev, entregas: entCorreccion });
    });

    return {
      PUBLICADA: publicadas,
      ENTREGADA: entregadas,
      NO_APROBADA: noAprobadas,
      APROBADA: aprobadas,
      REQUIERE_CORRECCION: correccion
    };
  };

  const gruposEvidencias = clasificarEvidencias();
  const evidenciasFiltradas = gruposEvidencias[filtroEstado] || [];

  const handleCrear = async (e) => {
    e.preventDefault();

    // HU-15: Validar ponderación entre 1% y 100%
    const pct = Number(crearForm.porcentaje);
    if (isNaN(pct) || pct < 1 || pct > 100) {
      addToast('La ponderación debe ubicarse entre 1% y 100%.', 'error');
      return;
    }

    try {
      await api.evidencias.crear({
        id_curso: 1,
        id_rap: Number(crearForm.id_rap),
        nombre: crearForm.nombre,
        descripcion: crearForm.descripcion,
        instrucciones: crearForm.instrucciones,
        porcentaje: Number(crearForm.porcentaje),
        fecha_limite: crearForm.fecha_limite || null,
        estado: 'PUBLICADA'
      });
      setStatusMsg('✅ Evidencia creada y publicada exitosamente en MySQL.');
      setCrearModalOpen(false);
      setCrearForm({ nombre: '', descripcion: '', instrucciones: '', porcentaje: 30, fecha_limite: '', id_rap: 1 });
      loadEvidencias();
      setTimeout(() => setStatusMsg(''), 4000);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleEntregar = async (e) => {
    e.preventDefault();

    // HU-16: Bloqueo de extensiones peligrosas
    const ext = (entregarForm.archivo_nombre || '').split('.').pop().toLowerCase();
    const prohibidas = ['exe', 'bat', 'cmd', 'sh', 'php', 'vbs', 'msi', 'ps1'];
    if (prohibidas.includes(ext)) {
      addToast(`La extensión .${ext} no está permitida por políticas de seguridad institucional.`, 'error');
      return;
    }

    try {
      if (editingEntregaId) {
        await api.evidencias.editarEntrega(editingEntregaId, {
          archivo_nombre: entregarForm.archivo_nombre || undefined,
          archivo_url: entregarForm.archivo_url || undefined,
          archivo_base64: entregarForm.archivo_base64 || undefined,
          comentario_aprendiz: entregarForm.comentario_aprendiz
        });
        setStatusMsg('✅ Entrega modificada y actualizada en MySQL.');
      } else {
        await api.evidencias.entregar(selectedEvidencia.id_evidencia, {
          id_inscripcion: 1,
          archivo_nombre: entregarForm.archivo_nombre || 'Enlace_Externo',
          archivo_url: entregarForm.archivo_url || '',
          archivo_base64: entregarForm.archivo_base64 || '',
          comentario_aprendiz: entregarForm.comentario_aprendiz
        });
        setStatusMsg('✅ Evidencia entregada exitosamente (nueva versión registrada en MySQL).');
      }
      setEntregarModalOpen(false);
      setEditingEntregaId(null);
      setEntregarForm({ archivo_nombre: '', archivo_url: '', archivo_base64: '', comentario_aprendiz: '' });
      window.dispatchEvent(new CustomEvent('edunova:notifications_updated'));
      loadEvidencias();
      setTimeout(() => setStatusMsg(''), 4000);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEditarEvidencia = async (e) => {
    e.preventDefault();
    try {
      await api.evidencias.actualizar(selectedEvidencia.id_evidencia, {
        nombre: crearForm.nombre,
        descripcion: crearForm.descripcion,
        instrucciones: crearForm.instrucciones,
        porcentaje: Number(crearForm.porcentaje),
        fecha_limite: crearForm.fecha_limite || null
      });
      setStatusMsg('✅ Evidencia actualizada en MySQL.');
      setEditarEvidenciaModalOpen(false);
      loadEvidencias();
      setTimeout(() => setStatusMsg(''), 4000);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEliminarEvidencia = async (id_evidencia) => {
    if (!window.confirm('¿Archivar esta evidencia (eliminación lógica)?')) return;
    try {
      await api.evidencias.eliminar(id_evidencia);
      setStatusMsg('🗑️ Evidencia archivada lógicamente.');
      loadEvidencias();
      setTimeout(() => setStatusMsg(''), 4000);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleCalificar = async (e) => {
    e.preventDefault();

    // HU-17: Validación de escala institucional 0.0 a 5.0
    const nota = Number(calificarForm.calificacion);
    if (isNaN(nota) || nota < 0 || nota > 5.0) {
      addToast('La calificación debe ubicarse en la escala institucional de 0.0 a 5.0.', 'error');
      return;
    }

    try {
      await api.evidencias.calificar(selectedEntrega.id_entrega, {
        calificacion: Number(calificarForm.calificacion),
        retroalimentacion: calificarForm.retroalimentacion,
        estado: calificarForm.estado
      });
      setStatusMsg('✅ Calificación registrada y notificación enviada al aprendiz.');
      setCalificarModalOpen(false);
      window.dispatchEvent(new CustomEvent('edunova:notifications_updated'));
      loadEvidencias();
      setTimeout(() => setStatusMsg(''), 4000);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-fadeIn font-sans">
      
      {/* Header Módulo 2 */}
      <div className="bg-[#1d1a18] p-6 rounded-[10px] border border-[#3d3a39] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[3px] bg-[#101010] text-[#fafafa] font-mono text-[10px] uppercase tracking-wider mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#ee6018] animate-pulse"></span>
            <span>MÓDULO 02 // GESTIÓN DE EVIDENCIAS Y ENTREGAS VERSIONADAS</span>
          </div>
          <h2 className="text-xl font-normal text-[#eeeeee] tracking-tight">
            Catálogo y Flujo de Evidencias Formativas
          </h2>
          <p className="text-xs text-[#8c8682] mt-0.5">
            Publicación, radicación de archivos con control de versiones y evaluación pedagógica
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          {(user.rol === 'INSTRUCTOR' || user.rol === 'ADMIN') && (
            <button
              onClick={() => setCrearModalOpen(true)}
              className="px-4 py-2 bg-[#fafafa] hover:bg-white text-[#101010] rounded-[3px] font-mono text-xs font-medium flex items-center gap-1.5 transition-colors"
            >
              <Plus size={14} className="text-[#ee6018]" />
              <span>Publicar Evidencia</span>
            </button>
          )}
          <button 
            onClick={loadEvidencias}
            className="px-3 py-2 bg-[#101010] hover:bg-[#1d1a18] text-[#eeeeee] border border-[#3d3a39] rounded-[3px] font-mono text-xs flex items-center gap-1.5"
          >
            <RefreshCw size={13} />
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3 bg-[#101010] border border-[#a0ca92] text-[#a0ca92] text-xs font-mono rounded-[3px]">
          {statusMsg}
        </div>
      )}

      {/* Barra de Pestañas por Estado */}
      <div className="edu-card p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <Filter size={14} className="text-[var(--text-secondary)] mr-1" />
          {[
            { id: 'PUBLICADA', label: 'Publicadas / Pendientes', count: gruposEvidencias.PUBLICADA.length },
            { id: 'ENTREGADA', label: 'Entregadas', count: gruposEvidencias.ENTREGADA.length },
            { id: 'APROBADA', label: 'Aprobadas', count: gruposEvidencias.APROBADA.length },
            { id: 'NO_APROBADA', label: 'No Aprobadas', count: gruposEvidencias.NO_APROBADA.length },
            { id: 'REQUIERE_CORRECCION', label: 'Requiere Corrección', count: gruposEvidencias.REQUIERE_CORRECCION.length }
          ].map(tab => {
            const active = filtroEstado === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setFiltroEstado(tab.id)}
                className={`px-3 py-1.5 rounded-lg border font-medium flex items-center gap-2 transition-all ${
                  active
                    ? 'bg-[var(--brand-light)] text-[var(--brand-primary)] border-[var(--brand-primary)] shadow-sm'
                    : 'bg-[var(--bg-surface-2)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  active ? 'bg-[var(--brand-primary)] text-white' : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
        <span className="text-[var(--text-secondary)] font-medium">
          {evidenciasFiltradas.length} {evidenciasFiltradas.length === 1 ? 'evidencia' : 'evidencias'} en esta pestaña
        </span>
      </div>

      {/* Lista de Evidencias */}
      {loading ? (
        <div className="p-8 text-center font-mono text-xs text-[#8c8682]">
          <RefreshCw size={18} className="animate-spin mx-auto mb-2 text-[#ee6018]" />
          CARGANDO EVIDENCIAS Y ENTREGAS VERSIONADAS...
        </div>
      ) : evidenciasFiltradas.length === 0 ? (
        <div className="edu-card p-10 text-center space-y-2">
          <FileText size={28} className="mx-auto text-[var(--text-secondary)] opacity-60" />
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            No hay evidencias en esta pestaña
          </p>
          <p className="text-xs text-[var(--text-secondary)]">
            {filtroEstado === 'PUBLICADA'
              ? 'Todas las evidencias publicadas ya fueron evaluadas y movidas a sus pestañas respectivas.'
              : 'Cuando una entrega sea evaluada con este estado, aparecerá automáticamente aquí.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {evidenciasFiltradas.map((ev) => {
            const rap = ev.rap;
            const tieneEntregas = ev.entregas && ev.entregas.length > 0;
            const ultimaEntrega = tieneEntregas ? ev.entregas[0] : null;

            return (
              <div key={ev.id_evidencia} className="bg-[#1d1a18] border border-[#3d3a39] rounded-[10px] p-6 hover:border-[#4d4947] transition-colors space-y-4">
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#3d3a39]">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-[3px] text-[10px] font-mono bg-[#101010] text-[#fafafa] border border-[#3d3a39]">
                      EVIDENCIA #{ev.id_evidencia}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-[3px] text-[10px] font-mono bg-[#101010] text-[#a0ca92] border border-[#a0ca92]/40">
                      PONDERACIÓN: {ev.porcentaje}%
                    </span>
                    {rap && (
                      <span className="px-2 py-0.5 text-[10px] font-mono text-[#8c8682] hidden md:inline">
                        RAP: [{rap.codigo}]
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono text-[#8c8682]">
                      Límite: <strong className="text-[#eeeeee]">{ev.fecha_limite ? new Date(ev.fecha_limite).toLocaleDateString() : 'Abierta'}</strong>
                    </span>
                    {(user.rol === 'INSTRUCTOR' || user.rol === 'ADMIN') && (
                      <>
                        <button
                          onClick={() => {
                            setSelectedEvidencia(ev);
                            setCrearForm({
                              nombre: ev.nombre,
                              descripcion: ev.descripcion || '',
                              instrucciones: ev.instrucciones || '',
                              porcentaje: ev.porcentaje,
                              fecha_limite: ev.fecha_limite ? new Date(ev.fecha_limite).toISOString().split('T')[0] : '',
                              id_rap: ev.id_rap || 1
                            });
                            setEditarEvidenciaModalOpen(true);
                          }}
                          className="p-1.5 bg-[#101010] hover:bg-[#24211f] text-[#eeeeee] border border-[#3d3a39] rounded-[3px]"
                          title="Editar actividad"
                        >
                          <Edit3 size={12} />
                        </button>
                        <button
                          onClick={() => handleEliminarEvidencia(ev.id_evidencia)}
                          className="p-1.5 bg-[#101010] hover:bg-[#24211f] text-[#ee6018] border border-[#3d3a39] rounded-[3px]"
                          title="Archivar evidencia (SoftDelete)"
                        >
                          <Trash2 size={12} />
                        </button>
                      </>
                    )}
                    {user.rol === 'APRENDIZ' && (
                      <button
                        onClick={() => {
                          setSelectedEvidencia(ev);
                          setEditingEntregaId(null);
                          setEntregarForm({ archivo_nombre: '', archivo_url: '', archivo_base64: '', comentario_aprendiz: '' });
                          setEntregarModalOpen(true);
                        }}
                        className="px-3 py-1 bg-[#101010] hover:bg-[#1d1a18] text-[#fafafa] border border-[#3d3a39] rounded-[3px] text-xs font-mono flex items-center gap-1.5 transition-colors"
                      >
                        <Upload size={12} className="text-[#ee6018]" />
                        <span>Entregar Versión</span>
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="text-base font-normal text-[#eeeeee] tracking-tight">{ev.nombre}</h4>
                  <p className="text-xs text-[#8c8682] mt-1 leading-relaxed">{ev.descripcion}</p>
                  {ev.instrucciones && (
                    <div className="mt-2 text-xs font-mono text-[#8c8682] bg-[#101010] p-2.5 rounded-[3px] border border-[#3d3a39]">
                      <strong className="text-[#fafafa]">Instrucciones: </strong>{ev.instrucciones}
                    </div>
                  )}
                </div>

                {/* Sub-sección: Historial de Entregas y Versiones */}
                {tieneEntregas && (
                  <div className="space-y-2 pt-2 border-t border-[#3d3a39]">
                    <span className="text-[10px] font-mono text-[#8c8682] uppercase tracking-wider block">
                      Entregas y Versiones Registradas ({ev.entregas.length}):
                    </span>
                    <div className="space-y-2">
                      {ev.entregas.map(ent => {
                        const estaAbierta = !ev.fecha_limite || new Date() <= new Date(ev.fecha_limite);
                        const puedeModificar = user.rol === 'APRENDIZ' && ent.estado !== 'APROBADA' && (estaAbierta || ent.estado === 'REQUIERE_CORRECCION' || ent.estado === 'NO_APROBADA');
                        return (
                        <div key={ent.id_entrega} className="bg-[#101010] border border-[#3d3a39] p-3 rounded-[4px] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span>{getRoleEmoji('APRENDIZ')}</span>
                              <span className="text-[#ee6018] font-bold">v{ent.version}</span>
                              <span className="text-[#eeeeee] font-medium">{ent.archivo_nombre}</span>
                              {ent.archivo_url && (
                                <div className="inline-flex items-center gap-2 flex-wrap">
                                  <span className="px-2 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-[10px] font-medium text-[var(--text-secondary)]">
                                    {getUploadOrigin(ent.archivo_url).label}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenPreview(ent)}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--brand-light)] text-[var(--brand-primary)] hover:opacity-80 text-[10px] font-medium"
                                  >
                                    <Eye size={11} /> Ver Archivo
                                  </button>
                                  <a
                                    href={ent.archivo_url.startsWith('/uploads') ? api.evidencias.descargarArchivoUrl(ent.id_entrega) : resolveFileUrl(ent.archivo_url)}
                                    download={ent.archivo_nombre || true}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 text-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline"
                                  >
                                    <Download size={11} /> Descargar
                                  </a>
                                </div>
                              )}
                              <span className={`px-2 py-0.2 rounded-[2px] text-[9px] ${
                                ent.estado === 'APROBADA' ? 'text-[#a0ca92] bg-[#a0ca92]/10' :
                                ent.estado === 'REQUIERE_CORRECCION' ? 'text-[#e05252] bg-[#e05252]/10' :
                                'text-[#ee6018] bg-[#ee6018]/10'
                              }`}>
                                {ent.estado}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#8c8682] mt-0.5 font-sans">
                              {ent.comentario_aprendiz || 'Sin notas del aprendiz'} · Fecha: {new Date(ent.fecha_entrega).toLocaleString()}
                            </p>
                            {ent.retroalimentacion && (
                              <p className="text-[11px] text-[#a0ca92] mt-1 font-sans">
                                {getRoleEmoji('INSTRUCTOR')} <em>Docente:</em> {ent.retroalimentacion} (Nota: {ent.calificacion})
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {puedeModificar && (
                              <button
                                onClick={() => {
                                  setSelectedEvidencia(ev);
                                  setEditingEntregaId(ent.id_entrega);
                                  setEntregarForm({
                                    archivo_nombre: ent.archivo_nombre || '',
                                    archivo_url: ent.archivo_url || '',
                                    archivo_base64: '',
                                    comentario_aprendiz: ent.comentario_aprendiz || ''
                                  });
                                  setEntregarModalOpen(true);
                                }}
                                className="px-2.5 py-1 bg-[#1d1a18] hover:bg-[#24211f] text-[#eeeeee] border border-[#3d3a39] rounded-[3px] text-[11px] flex items-center gap-1"
                              >
                                <Edit3 size={11} className="text-[#ee6018]" />
                                <span>Modificar Entrega</span>
                              </button>
                            )}
                            {(user.rol === 'INSTRUCTOR' || user.rol === 'ADMIN') && (
                              <button
                                onClick={() => { setSelectedEntrega(ent); setCalificarModalOpen(true); }}
                                className="px-3 py-1 bg-[#fafafa] hover:bg-white text-[#101010] rounded-[3px] text-[11px] font-medium transition-colors"
                              >
                                Calificar / Retroalimentar
                              </button>
                            )}
                          </div>
                        </div>
                        );
                      })}
                    </div>
                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Publicar Nueva Evidencia */}
      {crearModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#101010]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1d1a18] border border-[#3d3a39] rounded-[10px] p-6 max-w-lg w-full space-y-4">
            <h4 className="text-base font-normal text-[#eeeeee] tracking-tight">Publicar Nueva Evidencia</h4>
            
            <form onSubmit={handleCrear} className="space-y-3 font-mono text-xs">
              <div>
                <label className="block text-[#8c8682] mb-1">Nombre de la Evidencia:</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Consumo de APIs RESTful con JWT"
                  value={crearForm.nombre}
                  onChange={(e) => setCrearForm({ ...crearForm, nombre: e.target.value })}
                  className="w-full bg-[#101010] border border-[#3d3a39] rounded-[3px] p-2 text-[#eeeeee]"
                />
              </div>

              <div>
                <label className="block text-[#8c8682] mb-1">Descripción:</label>
                <textarea
                  rows="2"
                  value={crearForm.descripcion}
                  onChange={(e) => setCrearForm({ ...crearForm, descripcion: e.target.value })}
                  className="w-full bg-[#101010] border border-[#3d3a39] rounded-[3px] p-2 text-[#eeeeee]"
                />
              </div>

              <div>
                <label className="block text-[#8c8682] mb-1">Instrucciones de Entrega:</label>
                <textarea
                  rows="2"
                  placeholder="Formato requerido, enlace de repositorio o requisitos..."
                  value={crearForm.instrucciones}
                  onChange={(e) => setCrearForm({ ...crearForm, instrucciones: e.target.value })}
                  className="w-full bg-[#101010] border border-[#3d3a39] rounded-[3px] p-2 text-[#eeeeee]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#8c8682] mb-1">Ponderación (%):</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={crearForm.porcentaje}
                    onChange={(e) => setCrearForm({ ...crearForm, porcentaje: e.target.value })}
                    className="w-full bg-[#101010] border border-[#3d3a39] rounded-[3px] p-2 text-[#eeeeee]"
                  />
                </div>
                <div>
                  <label className="block text-[#8c8682] mb-1">Fecha Límite:</label>
                  <input
                    type="date"
                    value={crearForm.fecha_limite}
                    onChange={(e) => setCrearForm({ ...crearForm, fecha_limite: e.target.value })}
                    className="w-full bg-[#101010] border border-[#3d3a39] rounded-[3px] p-2 text-[#eeeeee]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCrearModalOpen(false)}
                  className="px-3 py-1.5 border border-[#3d3a39] text-[#8c8682] rounded-[3px]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#fafafa] text-[#101010] font-medium rounded-[3px]"
                >
                  Guardar y Publicar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Editar Evidencia */}
      {editarEvidenciaModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#101010]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1d1a18] border border-[#3d3a39] rounded-[10px] p-6 max-w-lg w-full space-y-4">
            <h4 className="text-base font-normal text-[#eeeeee] tracking-tight">Editar Evidencia</h4>
            <form onSubmit={handleEditarEvidencia} className="space-y-3 font-mono text-xs">
              <div>
                <label className="block text-[#8c8682] mb-1">Nombre:</label>
                <input type="text" required value={crearForm.nombre} onChange={(e) => setCrearForm({ ...crearForm, nombre: e.target.value })} className="w-full bg-[#101010] border border-[#3d3a39] rounded-[3px] p-2 text-[#eeeeee]" />
              </div>
              <div>
                <label className="block text-[#8c8682] mb-1">Descripción:</label>
                <textarea rows="2" value={crearForm.descripcion} onChange={(e) => setCrearForm({ ...crearForm, descripcion: e.target.value })} className="w-full bg-[#101010] border border-[#3d3a39] rounded-[3px] p-2 text-[#eeeeee]" />
              </div>
              <div>
                <label className="block text-[#8c8682] mb-1">Instrucciones:</label>
                <textarea rows="2" value={crearForm.instrucciones} onChange={(e) => setCrearForm({ ...crearForm, instrucciones: e.target.value })} className="w-full bg-[#101010] border border-[#3d3a39] rounded-[3px] p-2 text-[#eeeeee]" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#8c8682] mb-1">Ponderación (%):</label>
                  <input type="number" min="1" max="100" value={crearForm.porcentaje} onChange={(e) => setCrearForm({ ...crearForm, porcentaje: e.target.value })} className="w-full bg-[#101010] border border-[#3d3a39] rounded-[3px] p-2 text-[#eeeeee]" />
                </div>
                <div>
                  <label className="block text-[#8c8682] mb-1">Fecha Límite:</label>
                  <input type="date" value={crearForm.fecha_limite} onChange={(e) => setCrearForm({ ...crearForm, fecha_limite: e.target.value })} className="w-full bg-[#101010] border border-[#3d3a39] rounded-[3px] p-2 text-[#eeeeee]" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditarEvidenciaModalOpen(false)} className="px-3 py-1.5 border border-[#3d3a39] text-[#8c8682] rounded-[3px]">Cancelar</button>
                <button type="submit" className="px-4 py-1.5 bg-[#fafafa] text-[#101010] font-medium rounded-[3px]">Guardar Cambios</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Entregar o Modificar Evidencia */}
      {entregarModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#101010]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1d1a18] border border-[#3d3a39] rounded-[10px] p-6 max-w-lg w-full space-y-4">
            <h4 className="text-base font-normal text-[#eeeeee] tracking-tight">
              {editingEntregaId ? 'Modificar Entrega' : 'Radicar Entrega'} // {selectedEvidencia?.nombre}
            </h4>

            <form onSubmit={handleEntregar} className="space-y-3 font-mono text-xs">
              <div>
                <label className="block text-[#8c8682] mb-1">Subir Archivo (PDF, DOCX, ZIP, Imágenes - Máx 10MB):</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.zip,.rar,.png,.jpg,.jpeg,.webp,.txt,.xlsx"
                  onChange={handleFileChange}
                  className="w-full bg-[#101010] border border-[#3d3a39] rounded-[3px] p-2 text-[#eeeeee]"
                />
                {entregarForm.archivo_nombre && (
                  <p className="text-[11px] text-[#a0ca92] mt-1">📎 Seleccionado: {entregarForm.archivo_nombre}</p>
                )}
              </div>

              <div>
                <label className="block text-[#8c8682] mb-1">O Enlace Externo (GitHub, Drive, Figma):</label>
                <input
                  type="url"
                  placeholder="https://github.com/..."
                  value={entregarForm.archivo_url}
                  onChange={(e) => setEntregarForm({ ...entregarForm, archivo_url: e.target.value })}
                  className="w-full bg-[#101010] border border-[#3d3a39] rounded-[3px] p-2 text-[#eeeeee]"
                />
              </div>

              <div>
                <label className="block text-[#8c8682] mb-1">Comentario para el Instructor:</label>
                <textarea
                  rows="3"
                  placeholder="Detalles sobre la solución entregada..."
                  value={entregarForm.comentario_aprendiz}
                  onChange={(e) => setEntregarForm({ ...entregarForm, comentario_aprendiz: e.target.value })}
                  className="w-full bg-[#101010] border border-[#3d3a39] rounded-[3px] p-2 text-[#eeeeee]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEntregarModalOpen(false)}
                  className="px-3 py-1.5 border border-[#3d3a39] text-[#8c8682] rounded-[3px]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#fafafa] text-[#101010] font-medium rounded-[3px]"
                >
                  Radicar Entrega
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Calificar Entrega */}
      {calificarModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#101010]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1d1a18] border border-[#3d3a39] rounded-[10px] p-6 max-w-lg w-full space-y-4">
            <h4 className="text-base font-normal text-[#eeeeee] tracking-tight">
              Calificar Entrega v{selectedEntrega?.version}
            </h4>

            <form onSubmit={handleCalificar} className="space-y-3 font-mono text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#8c8682] mb-1">Calificación (0.0 - 5.0):</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="5.0"
                    required
                    value={calificarForm.calificacion}
                    onChange={(e) => setCalificarForm({ ...calificarForm, calificacion: e.target.value })}
                    className="w-full bg-[#101010] border border-[#3d3a39] rounded-[3px] p-2 text-[#eeeeee]"
                  />
                </div>
                <div>
                  <label className="block text-[#8c8682] mb-1">Estado de la Entrega:</label>
                  <select
                    value={calificarForm.estado}
                    onChange={(e) => setCalificarForm({ ...calificarForm, estado: e.target.value })}
                    className="w-full bg-[#101010] border border-[#3d3a39] rounded-[3px] p-2 text-[#eeeeee]"
                  >
                    <option value="APROBADA">APROBADA (Acreditada)</option>
                    <option value="REQUIERE_CORRECCION">REQUIERE_CORRECCION (Ajustar y nueva versión)</option>
                    <option value="NO_APROBADA">NO_APROBADA (Deficiente)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[#8c8682] mb-1">Retroalimentación Formativa:</label>
                <textarea
                  rows="3"
                  placeholder="Aspectos sobresalientes y sugerencias de mejora..."
                  value={calificarForm.retroalimentacion}
                  onChange={(e) => setCalificarForm({ ...calificarForm, retroalimentacion: e.target.value })}
                  className="w-full bg-[#101010] border border-[#3d3a39] rounded-[3px] p-2 text-[#eeeeee]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCalificarModalOpen(false)}
                  className="px-3 py-1.5 border border-[#3d3a39] text-[#8c8682] rounded-[3px]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#fafafa] text-[#101010] font-medium rounded-[3px]"
                >
                  Registrar Nota en MySQL
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Vista Previa de Archivo Entregado */}
      {previewEntrega && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="edu-card max-w-4xl w-full p-5 space-y-4 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
              <div className="min-w-0">
                <h4 className="text-sm font-semibold text-[var(--text-primary)] truncate">
                  {previewEntrega.archivo_nombre || 'Archivo de Evidencia'}
                </h4>
                <p className="text-xs text-[var(--text-secondary)]">
                  Versión v{previewEntrega.version} · Origen: <strong>{getUploadOrigin(previewEntrega.archivo_url).label}</strong> · Subido el {new Date(previewEntrega.fecha_entrega).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={resolveFileUrl(previewEntrega.archivo_url)}
                  target="_blank"
                  rel="noreferrer"
                  className="edu-btn-secondary px-3 py-1.5 text-xs flex items-center gap-1.5"
                >
                  <Eye size={13} /> Abrir en pestaña
                </a>
                <a
                  href={previewEntrega.archivo_url?.startsWith('/uploads') ? api.evidencias.descargarArchivoUrl(previewEntrega.id_entrega) : resolveFileUrl(previewEntrega.archivo_url)}
                  download={previewEntrega.archivo_nombre || true}
                  className="edu-btn-primary px-3 py-1.5 text-xs flex items-center gap-1.5"
                >
                  <Download size={13} /> Descargar
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewEntrega(null)}
                  className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  Cerrar
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] min-h-[320px] flex items-center justify-center p-3">
              {previewLoading ? (
                <div className="text-center space-y-2 p-6 text-xs text-[var(--text-secondary)]">
                  <RefreshCw size={22} className="animate-spin mx-auto text-[var(--brand-primary)]" />
                  <p>Cargando vista previa del documento...</p>
                </div>
              ) : previewError ? (
                <div className="text-center space-y-3 p-6 max-w-md">
                  <AlertCircle size={32} className="mx-auto text-amber-500" />
                  <p className="text-sm font-medium text-[var(--text-primary)]">{previewEntrega.archivo_nombre}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{previewError}</p>
                </div>
              ) : previewData?.tipo === 'missing' ? (
                <div className="text-center space-y-3 p-6 max-w-md">
                  <FileText size={36} className="mx-auto text-[var(--brand-primary)]" />
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    {previewEntrega.archivo_nombre}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {previewData.mensaje}
                  </p>
                </div>
              ) : previewData?.tipo === 'html' ? (
                <div
                  className="w-full h-[65vh] overflow-auto bg-white text-slate-900 p-6 rounded-lg shadow-inner prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: previewData.html || '<p>Documento vacío.</p>' }}
                />
              ) : previewData?.tipo === 'text' ? (
                <pre className="w-full h-[65vh] overflow-auto bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 p-4 rounded-lg text-xs font-mono whitespace-pre-wrap">
                  {previewData.text}
                </pre>
              ) : getUploadOrigin(previewEntrega.archivo_url).type === 'gdrive' ? (
                <iframe
                  src={getGoogleDriveEmbedUrl(previewEntrega.archivo_url)}
                  title={previewEntrega.archivo_nombre}
                  className="w-full h-[65vh] rounded border-0 bg-white"
                  allow="autoplay"
                />
              ) : /\.(png|jpg|jpeg|webp|gif)$/i.test(previewEntrega.archivo_url || previewEntrega.archivo_nombre || '') ? (
                <img
                  src={resolveFileUrl(previewEntrega.archivo_url)}
                  alt={previewEntrega.archivo_nombre}
                  className="max-h-[65vh] max-w-full object-contain rounded"
                />
              ) : /\.pdf$/i.test(previewEntrega.archivo_url || previewEntrega.archivo_nombre || '') && previewEntrega.archivo_url?.startsWith('/uploads') ? (
                <iframe
                  src={resolveFileUrl(previewEntrega.archivo_url)}
                  title={previewEntrega.archivo_nombre}
                  className="w-full h-[65vh] rounded border-0 bg-white"
                />
              ) : (
                <div className="text-center space-y-3 p-6 max-w-md">
                  <FileText size={36} className="mx-auto text-[var(--brand-primary)]" />
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    {previewEntrega.archivo_nombre}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Origen: <strong>{getUploadOrigin(previewEntrega.archivo_url).label}</strong>.{' '}
                    {previewEntrega.archivo_url?.startsWith('http')
                      ? `Enlace registrado: ${previewEntrega.archivo_url}`
                      : `Formato (${(previewEntrega.archivo_nombre || '').split('.').pop()?.toUpperCase() || 'ARCHIVO'}) disponible para descarga.`}
                  </p>
                  <a
                    href={resolveFileUrl(previewEntrega.archivo_url)}
                    download={previewEntrega.archivo_url?.startsWith('/uploads') ? (previewEntrega.archivo_nombre || true) : undefined}
                    target="_blank"
                    rel="noreferrer"
                    className="edu-btn-primary px-4 py-2 text-xs inline-flex items-center gap-2"
                  >
                    <Download size={14} /> {previewEntrega.archivo_url?.startsWith('http') ? 'Abrir Enlace Externo' : 'Descargar / Abrir Archivo'}
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}


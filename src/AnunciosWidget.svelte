<script lang="ts">
  import type { Anuncio, RolUsuario } from './types';
  import { fetchAnuncios, createAnuncio, deleteAnuncio, decodeJwtPayload } from './services/api';

  let anuncios = $state<Anuncio[]>([]);
  let loading = $state(true);
  let error = $state<string | null>(null);
  let userRol = $state<RolUsuario | null>(null);
  let searchQuery = $state('');

  // Create form state
  let showForm = $state(false);
  let formTitulo = $state('');
  let formContenido = $state('');
  let formTipo = $state<'info' | 'urgente' | 'mantenimiento'>('info');
  let submitting = $state(false);

  const isComite = $derived(userRol === 'comite');

  const filteredAnuncios = $derived(
    searchQuery.trim()
      ? anuncios.filter(
          (a) =>
            a.titulo.toLowerCase().includes(searchQuery.toLowerCase()) ||
            a.contenido.toLowerCase().includes(searchQuery.toLowerCase())
        )
      : anuncios
  );

  // Stats
  const totalCount = $derived(anuncios.length);
  const urgenteCount = $derived(anuncios.filter((a) => a.tipo === 'urgente').length);
  const infoCount = $derived(anuncios.filter((a) => a.tipo === 'info').length);
  const mantenimientoCount = $derived(anuncios.filter((a) => a.tipo === 'mantenimiento').length);

  async function loadAnuncios() {
    loading = true;
    error = null;
    try {
      const result = await fetchAnuncios();
      anuncios = result.data;
    } catch (e) {
      error = e instanceof Error ? e.message : 'Error al cargar anuncios';
    } finally {
      loading = false;
    }
  }

  async function handleCreate() {
    if (!formTitulo.trim() || !formContenido.trim()) return;
    submitting = true;
    try {
      await createAnuncio({ titulo: formTitulo, contenido: formContenido, tipo: formTipo });
      formTitulo = '';
      formContenido = '';
      formTipo = 'info';
      showForm = false;
      await loadAnuncios();
    } catch (e) {
      error = e instanceof Error ? e.message : 'Error al crear anuncio';
    } finally {
      submitting = false;
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteAnuncio(id);
      anuncios = anuncios.filter((a) => a.id !== id);
    } catch (e) {
      error = e instanceof Error ? e.message : 'Error al eliminar anuncio';
    }
  }

  function formatDate(iso: string): string {
    const d = new Date(iso);
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  }

  function badgeLabel(tipo: string): string {
    return tipo === 'urgente' ? 'URGENTE' : tipo === 'mantenimiento' ? 'MANTENIMIENTO' : 'INFO';
  }

  $effect(() => {
    const jwt = decodeJwtPayload();
    userRol = jwt?.rol ?? null;
    loadAnuncios();
  });
</script>

<div class="anuncios">
  <!-- Header -->
  <div class="anuncios__header">
    <div class="anuncios__header-left">
      <h2 class="anuncios__title">ANUNCIOS</h2>
      <span class="anuncios__subtitle">gestionar avisos del residencial</span>
    </div>
    <div class="anuncios__header-right">
      <div class="anuncios__search">
        <svg class="anuncios__search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#777" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input
          class="anuncios__search-input"
          type="text"
          placeholder="buscar..."
          bind:value={searchQuery}
        />
      </div>
      {#if isComite}
        <button class="anuncios__btn-nuevo" onclick={() => (showForm = !showForm)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          {showForm ? 'CANCELAR' : 'NUEVO ANUNCIO'}
        </button>
      {/if}
    </div>
  </div>

  {#if error}
    <div class="anuncios__error">{error}</div>
  {/if}

  <!-- Create Form -->
  {#if showForm && isComite}
    <form class="anuncios__form" onsubmit={(e) => { e.preventDefault(); handleCreate(); }}>
      <input class="anuncios__form-input" type="text" placeholder="Título del anuncio" bind:value={formTitulo} required maxlength="200" />
      <textarea class="anuncios__form-textarea" placeholder="Contenido del anuncio..." bind:value={formContenido} required rows="3"></textarea>
      <div class="anuncios__form-row">
        <select class="anuncios__form-select" bind:value={formTipo}>
          <option value="info">Info</option>
          <option value="urgente">Urgente</option>
          <option value="mantenimiento">Mantenimiento</option>
        </select>
        <button class="anuncios__form-submit" type="submit" disabled={submitting}>
          {submitting ? 'Publicando...' : 'PUBLICAR'}
        </button>
      </div>
    </form>
  {/if}

  <!-- Stats Row (comité only) -->
  {#if isComite}
    <div class="anuncios__stats">
      <div class="anuncios__stat-card">
        <span class="anuncios__stat-label">TOTAL_ANUNCIOS</span>
        <span class="anuncios__stat-value">{totalCount}</span>
        <span class="anuncios__stat-sub anuncios__stat-sub--success">activos</span>
      </div>
      <div class="anuncios__stat-card">
        <span class="anuncios__stat-label">URGENTES</span>
        <span class="anuncios__stat-value anuncios__stat-value--danger">{urgenteCount}</span>
        <span class="anuncios__stat-sub anuncios__stat-sub--danger">activos ahora</span>
      </div>
      <div class="anuncios__stat-card">
        <span class="anuncios__stat-label">INFORMATIVOS</span>
        <span class="anuncios__stat-value anuncios__stat-value--success">{infoCount}</span>
        <span class="anuncios__stat-sub">publicados</span>
      </div>
      <div class="anuncios__stat-card">
        <span class="anuncios__stat-label">MANTENIMIENTO</span>
        <span class="anuncios__stat-value anuncios__stat-value--orange">{mantenimientoCount}</span>
        <span class="anuncios__stat-sub">programados</span>
      </div>
    </div>
  {/if}

  <!-- List header -->
  <div class="anuncios__list-header">
    <span class="anuncios__list-title">ANUNCIOS_RECIENTES</span>
  </div>

  <!-- List -->
  {#if loading}
    <div class="anuncios__loading">
      <div class="anuncios__spinner"></div>
      Cargando anuncios...
    </div>
  {:else if filteredAnuncios.length === 0}
    <p class="anuncios__empty">No hay anuncios publicados.</p>
  {:else}
    <div class="anuncios__list">
      {#each filteredAnuncios as item (item.id)}
        {#if isComite}
          <!-- Comité view: row layout with actions -->
          <div class="anuncios__row">
            <div class="anuncios__row-left">
              <span class="anuncios__row-title">{item.titulo}</span>
              <div class="anuncios__row-meta">
                <span class="anuncios__row-date">{formatDate(item.fechaPublicacion)}</span>
                <span class="anuncios__badge anuncios__badge--{item.tipo}">{badgeLabel(item.tipo)}</span>
              </div>
            </div>
            <div class="anuncios__row-actions">
              <button class="anuncios__action-btn anuncios__action-btn--edit">editar</button>
              <button class="anuncios__action-btn anuncios__action-btn--delete" onclick={() => handleDelete(item.id)}>eliminar</button>
            </div>
          </div>
        {:else}
          <!-- Habitante view: card layout with description -->
          <div class="anuncios__card">
            <span class="anuncios__card-title">{item.titulo}</span>
            <p class="anuncios__card-desc">{item.contenido}</p>
            <div class="anuncios__card-meta">
              <span class="anuncios__card-date">{formatDate(item.fechaPublicacion)}</span>
              <span class="anuncios__badge anuncios__badge--{item.tipo}">{badgeLabel(item.tipo)}</span>
            </div>
          </div>
        {/if}
      {/each}
    </div>
  {/if}
</div>

<style>
  @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@400;600;700&family=JetBrains+Mono:wght@400;600;700&display=swap');

  .anuncios {
    font-family: 'JetBrains Mono', monospace;
    color: #ffffff;
  }

  /* Header */
  .anuncios__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
    flex-wrap: wrap;
    gap: 12px;
  }

  .anuncios__header-left {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .anuncios__title {
    font-family: 'Oswald', sans-serif;
    font-size: 32px;
    font-weight: 600;
    margin: 0;
    color: #ffffff;
  }

  .anuncios__subtitle {
    font-size: 13px;
    color: #777777;
  }

  .anuncios__header-right {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .anuncios__search {
    display: flex;
    align-items: center;
    gap: 8px;
    background: #2d2d2d;
    border-radius: 8px;
    padding: 10px 16px;
  }

  .anuncios__search-icon {
    flex-shrink: 0;
  }

  .anuncios__search-input {
    background: none;
    border: none;
    color: #ffffff;
    font-family: 'JetBrains Mono', monospace;
    font-size: 12px;
    outline: none;
    width: 120px;
  }

  .anuncios__search-input::placeholder {
    color: #777777;
  }

  .anuncios__btn-nuevo {
    display: flex;
    align-items: center;
    gap: 8px;
    background: #ff6b35;
    border: none;
    border-radius: 8px;
    padding: 10px 20px;
    color: #ffffff;
    font-family: 'JetBrains Mono', monospace;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.2s;
  }

  .anuncios__btn-nuevo:hover {
    background: #e55a28;
  }

  /* Error */
  .anuncios__error {
    padding: 12px 16px;
    background: rgba(255, 68, 68, 0.1);
    border: 1px solid rgba(255, 68, 68, 0.25);
    border-radius: 8px;
    color: #ff4444;
    font-size: 12px;
    margin-bottom: 16px;
  }

  /* Create form */
  .anuncios__form {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 24px;
    padding: 20px;
    background: #212121;
    border-radius: 16px;
  }

  .anuncios__form-input,
  .anuncios__form-textarea,
  .anuncios__form-select {
    background: #1a1a1a;
    border: 1px solid #2d2d2d;
    border-radius: 8px;
    padding: 10px 14px;
    color: #ffffff;
    font-family: 'JetBrains Mono', monospace;
    font-size: 12px;
  }

  .anuncios__form-input:focus,
  .anuncios__form-textarea:focus,
  .anuncios__form-select:focus {
    outline: none;
    border-color: #ff6b35;
  }

  .anuncios__form-textarea {
    resize: vertical;
    min-height: 60px;
  }

  .anuncios__form-row {
    display: flex;
    gap: 10px;
    align-items: center;
  }

  .anuncios__form-select {
    flex: 1;
  }

  .anuncios__form-submit {
    padding: 10px 20px;
    background: #ff6b35;
    border: none;
    border-radius: 8px;
    color: #ffffff;
    font-family: 'JetBrains Mono', monospace;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.2s;
  }

  .anuncios__form-submit:hover:not(:disabled) {
    background: #e55a28;
  }

  .anuncios__form-submit:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* Stats row */
  .anuncios__stats {
    display: flex;
    gap: 16px;
    margin-bottom: 24px;
  }

  .anuncios__stat-card {
    flex: 1;
    background: #212121;
    border-radius: 16px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .anuncios__stat-label {
    font-size: 10px;
    color: #777777;
    font-weight: normal;
  }

  .anuncios__stat-value {
    font-family: 'Oswald', sans-serif;
    font-size: 36px;
    font-weight: 600;
    color: #ffffff;
    line-height: 1;
  }

  .anuncios__stat-value--danger {
    color: #ff4444;
  }

  .anuncios__stat-value--success {
    color: #00d4aa;
  }

  .anuncios__stat-value--orange {
    color: #ff6b35;
  }

  .anuncios__stat-sub {
    font-size: 10px;
    color: #777777;
  }

  .anuncios__stat-sub--success {
    color: #00d4aa;
  }

  .anuncios__stat-sub--danger {
    color: #ff4444;
  }

  /* List header */
  .anuncios__list-header {
    margin-bottom: 12px;
  }

  .anuncios__list-title {
    font-family: 'Oswald', sans-serif;
    font-size: 16px;
    font-weight: 600;
    color: #ffffff;
  }

  /* List */
  .anuncios__list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  /* Comité row */
  .anuncios__row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #212121;
    border-radius: 16px;
    padding: 16px 20px;
  }

  .anuncios__row-left {
    display: flex;
    flex-direction: column;
    gap: 4px;
    flex: 1;
    min-width: 0;
  }

  .anuncios__row-title {
    font-size: 13px;
    color: #ffffff;
  }

  .anuncios__row-meta {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .anuncios__row-date {
    font-size: 10px;
    color: #777777;
  }

  .anuncios__row-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
    margin-left: 16px;
  }

  .anuncios__action-btn {
    background: #2d2d2d;
    border: none;
    border-radius: 6px;
    padding: 6px 12px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    cursor: pointer;
    transition: background 0.2s;
  }

  .anuncios__action-btn--edit {
    color: #00d4aa;
  }

  .anuncios__action-btn--edit:hover {
    background: #3d3d3d;
  }

  .anuncios__action-btn--delete {
    color: #ff4444;
  }

  .anuncios__action-btn--delete:hover {
    background: #3d3d3d;
  }

  /* Habitante card */
  .anuncios__card {
    background: #212121;
    border-radius: 16px;
    padding: 16px 20px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .anuncios__card-title {
    font-size: 13px;
    color: #ffffff;
  }

  .anuncios__card-desc {
    font-size: 11px;
    color: #777777;
    margin: 0;
    line-height: 1.5;
  }

  .anuncios__card-meta {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .anuncios__card-date {
    font-size: 10px;
    color: #777777;
  }

  /* Badge */
  .anuncios__badge {
    font-size: 9px;
    font-weight: 700;
    padding: 4px 10px;
    border-radius: 4px;
    text-transform: uppercase;
  }

  .anuncios__badge--urgente {
    background: #ff4444;
    color: #ffffff;
  }

  .anuncios__badge--info {
    background: #00d4aa;
    color: #ffffff;
  }

  .anuncios__badge--mantenimiento {
    background: #ff6b35;
    color: #ffffff;
  }

  /* States */
  .anuncios__loading {
    display: flex;
    align-items: center;
    gap: 10px;
    color: #777777;
    font-size: 13px;
    padding: 32px 0;
  }

  .anuncios__spinner {
    width: 18px;
    height: 18px;
    border: 2px solid #2d2d2d;
    border-top-color: #ff6b35;
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .anuncios__empty {
    color: #777777;
    font-size: 13px;
    text-align: center;
    padding: 32px 0;
  }

  /* Responsive */
  @media (max-width: 768px) {
    .anuncios__header {
      flex-direction: column;
      align-items: flex-start;
    }

    .anuncios__header-right {
      width: 100%;
      flex-direction: column;
    }

    .anuncios__search {
      width: 100%;
    }

    .anuncios__search-input {
      width: 100%;
    }

    .anuncios__btn-nuevo {
      width: 100%;
      justify-content: center;
    }

    .anuncios__stats {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    .anuncios__row {
      flex-direction: column;
      align-items: flex-start;
      gap: 12px;
    }

    .anuncios__row-actions {
      margin-left: 0;
    }
  }
</style>

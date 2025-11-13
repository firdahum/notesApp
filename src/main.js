import {
  getNotes,
  getArchivedNotes,
  createNote,
  deleteNote,
  archiveNote,
  unarchiveNote,
} from './api.js';
import Swal from 'sweetalert2';
import anime from 'animejs/lib/anime.es.js';

/* Loading */
class LoadingIndicator extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <div class="loading-overlay" id="loadingOverlay" style="display:none;">
        <div class="loading-box">
          <div class="spinner"></div>
          <div>Loading...</div>
        </div>
      </div>
    `;
  }

  show() {
    this.querySelector('#loadingOverlay').style.display = 'flex';
  }
  hide() {
    this.querySelector('#loadingOverlay').style.display = 'none';
  }
}
customElements.define('loading-indicator', LoadingIndicator);

/* App Bar */
class AppBar extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <header class="app-bar">
        <h1>📒 Humaira's Notes</h1>
        <div class="tabs">
          <button id="btnActive">Catatan Aktif</button>
          <button id="btnArchived">Catatan Arsip</button>
        </div>
      </header>
    `;
  }
}
customElements.define('app-bar', AppBar);

/* Note Item */
class NoteItem extends HTMLElement {
  connectedCallback() {
    const title = this.getAttribute('title');
    const body = this.getAttribute('body');
    const date = this.getAttribute('date');
    const id = this.getAttribute('note-id');
    const archived = this.getAttribute('archived') === 'true';
    const loading = document.querySelector('loading-indicator');

    this.innerHTML = `
      <div class="note-card">
        <h3>${title}</h3>
        <p>${body}</p>
        <small class="note-date">📅 ${new Date(date).toLocaleString()}</small>
        <div class="note-actions">
          <button class="note-archive">${archived ? 'Pulihkan' : 'Arsipkan'}</button>
          <button class="note-delete" data-id="${id}">❌</button>
        </div>
      </div>
    `;

    anime({
      targets: this.querySelector('.note-card'),
      opacity: [0, 1],
      translateY: [20, 0],
      duration: 600,
      easing: 'easeOutCubic',
    });

    // Hapus Catatan
    this.querySelector('.note-delete').addEventListener('click', async () => {
      const confirm = await Swal.fire({
        title: 'Yakin hapus catatan?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Ya, hapus!',
        cancelButtonText: 'Batal',
      });
      if (!confirm.isConfirmed) return;

      try {
        loading.show();
        await deleteNote(id);
        this.dispatchEvent(new CustomEvent('note-deleted', { bubbles: true }));
        Swal.fire('Berhasil!', 'Catatan dihapus.', 'success');
      } catch (err) {
        Swal.fire('Gagal!', err.message, 'error');
      } finally {
        loading.hide();
      }
    });

    // Arsip / Pulihkan Catatan
    this.querySelector('.note-archive').addEventListener('click', async () => {
      try {
        loading.show();
        if (archived) {
          await unarchiveNote(id);
          Swal.fire('Dipulihkan!', 'Catatan berhasil dipulihkan.', 'success');
        } else {
          await archiveNote(id);
          Swal.fire('Diarsipkan!', 'Catatan berhasil diarsipkan.', 'success');
        }
        this.dispatchEvent(new CustomEvent('note-updated', { bubbles: true }));
      } catch (err) {
        Swal.fire('Gagal!', err.message, 'error');
      } finally {
        loading.hide();
      }
    });
  }
}
customElements.define('note-item', NoteItem);

/* Note Form */
class NoteForm extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <form id="noteForm">
        <input type="text" id="noteTitle" placeholder="Judul catatan..." required />
        <textarea id="noteBody" rows="3" placeholder="Isi catatan..." required></textarea>
        <button type="submit">Tambah Catatan</button>
      </form>
    `;

    const form = this.querySelector('#noteForm');
    const title = this.querySelector('#noteTitle');
    const body = this.querySelector('#noteBody');
    const loading = document.querySelector('loading-indicator');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        loading.show();
        await createNote({ title: title.value, body: body.value });
        Swal.fire('Sukses!', 'Catatan berhasil ditambahkan.', 'success');
        form.reset();
        document.dispatchEvent(new CustomEvent('note-created'));
      } catch (err) {
        Swal.fire('Gagal!', err.message, 'error');
      } finally {
        loading.hide();
      }
    });
  }
}
customElements.define('note-form', NoteForm);

/* Render Notes */
async function renderNotes(showArchived = false) {
  const container = document.querySelector('#notesContainer');
  const loading = document.querySelector('loading-indicator');
  container.innerHTML = '';

  try {
    loading.show();
    const notes = showArchived ? await getArchivedNotes() : await getNotes();
    if (!notes.length) {
      container.innerHTML = `<p style="text-align:center;color:#ff3385">Tidak ada catatan.</p>`;
      return;
    }

    notes.forEach((note) => {
      const item = document.createElement('note-item');
      item.setAttribute('title', note.title);
      item.setAttribute('body', note.body);
      item.setAttribute('date', note.createdAt);
      item.setAttribute('note-id', note.id);
      item.setAttribute('archived', note.archived);
      container.appendChild(item);
    });
  } catch (err) {
    Swal.fire('Gagal!', err.message, 'error');
  } finally {
    loading.hide();
  }
}

/* DOM Ready */
document.addEventListener('DOMContentLoaded', async () => {
  if (!document.querySelector('loading-indicator')) {
    const l = document.createElement('loading-indicator');
    document.body.appendChild(l);
  }

  const loading = document.querySelector('loading-indicator');
  loading.show();

  await new Promise((resolve) => setTimeout(resolve, 100));

  await renderNotes(false);
  loading.hide();

  document.querySelector('#btnActive').addEventListener('click', () => renderNotes(false));
  document.querySelector('#btnArchived').addEventListener('click', () => renderNotes(true));
  document.addEventListener('note-created', () => renderNotes(false));
  document.addEventListener('note-deleted', () => renderNotes(false));
  document.addEventListener('note-updated', () => renderNotes(false));
});

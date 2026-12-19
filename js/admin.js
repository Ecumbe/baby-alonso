import { fetchAdminRecords } from './supabase-client.js?v=20261219-1';

const SESSION_KEY = 'pooh_allonso_guest_session';
const message = document.getElementById('admin-message');
const rows = document.getElementById('guest-rows');
const exportButton = document.getElementById('btn-export');
let exportRows = [];

function hasAdminSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')?.admin === true;
  } catch {
    return false;
  }
}

function normalizedName(value) {
  return String(value || '').trim().replace(/\s+/g, ' ').toLocaleLowerCase('es');
}

function attendanceLabel(value) {
  if (value === true) return 'Asistirá';
  if (value === false) return 'No asistirá';
  return 'Pendiente';
}

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString('es-EC');
}

function appendCell(row, value, className = '') {
  const cell = document.createElement('td');
  cell.textContent = value;
  if (className) cell.className = className;
  row.appendChild(cell);
  return cell;
}

async function loadRecords() {
  if (!hasAdminSession()) {
    message.textContent = 'Inicia sesión como administrador desde la invitación para consultar este registro.';
    message.classList.add('is-error');
    exportButton.disabled = true;
    return;
  }

  message.textContent = 'Cargando invitados…';
  message.classList.remove('is-error');
  document.getElementById('btn-refresh').disabled = true;
  exportButton.disabled = true;

  const result = await fetchAdminRecords();
  document.getElementById('btn-refresh').disabled = false;
  if (!result.ok) {
    message.textContent = 'No se pudo cargar el reporte. Revisa que la migración de supabase/schema.sql esté aplicada.';
    message.classList.add('is-error');
    return;
  }

  const wishesByName = new Map();
  result.wishes.forEach((wish) => {
    const key = normalizedName(wish.nombre);
    const items = wishesByName.get(key) || [];
    items.push(wish.mensaje);
    wishesByName.set(key, items);
  });

  const guests = result.guests;
  const yesCount = guests.filter((guest) => guest.asistira === true).length;
  const noCount = guests.filter((guest) => guest.asistira === false).length;
  document.getElementById('count-total').textContent = String(guests.length);
  document.getElementById('count-yes').textContent = String(yesCount);
  document.getElementById('count-no').textContent = String(noCount);
  document.getElementById('count-pending').textContent = String(guests.length - yesCount - noCount);

  rows.replaceChildren();
  exportRows = guests.map((guest) => {
    const messages = [guest.mensaje, ...(wishesByName.get(normalizedName(guest.nombre)) || [])]
      .filter(Boolean)
      .join('\n');
    const row = document.createElement('tr');
    appendCell(row, guest.nombre || '—');
    const statusCell = appendCell(row, attendanceLabel(guest.asistira));
    statusCell.replaceChildren();
    const pill = document.createElement('span');
    pill.className = `status-pill${guest.asistira === true ? ' is-yes' : guest.asistira === false ? ' is-no' : ''}`;
    pill.textContent = attendanceLabel(guest.asistira);
    statusCell.appendChild(pill);
    appendCell(row, String(guest.acompanantes ?? 0));
    appendCell(row, formatDate(guest.created_at));
    appendCell(row, messages || '—');
    rows.appendChild(row);

    return [guest.nombre || '', attendanceLabel(guest.asistira), guest.acompanantes ?? 0, formatDate(guest.created_at), messages];
  });

  message.textContent = `Reporte actualizado. ${guests.length} invitado(s) registrado(s).`;
  exportButton.disabled = false;
}

function downloadExcelWorkbook() {
  const XLSX = window.XLSX;
  if (!XLSX) {
    message.textContent = 'No se cargó el generador de Excel. Revisa tu conexión e inténtalo otra vez.';
    message.classList.add('is-error');
    return;
  }

  const headings = ['Invitado', 'Asistencia', 'Acompañantes', 'Fecha de registro', 'Mensajes'];
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.aoa_to_sheet([headings, ...exportRows]);
  worksheet['!cols'] = [{ wch: 30 }, { wch: 20 }, { wch: 16 }, { wch: 24 }, { wch: 60 }];
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Invitados');
  XLSX.writeFile(workbook, `invitados-baby-alonso-${new Date().toISOString().slice(0, 10)}.xlsx`, {
    compression: true,
  });
}

document.getElementById('btn-refresh').addEventListener('click', loadRecords);
exportButton.addEventListener('click', downloadExcelWorkbook);
loadRecords();

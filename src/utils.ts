export function loadFromLocalStorage<T>(key: string, defaultValue: T): T {
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      return JSON.parse(saved) as T;
    }
  } catch (e) {
    console.error('Error reading localStorage key', key, e);
  }
  return defaultValue;
}

export function saveToLocalStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Error writing to localStorage key', key, e);
  }
}

export function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function generateWhatsAppLink(phone: string, text: string): string {
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  // Format international number if starting with 0
  const formattedPhone = cleanPhone.startsWith('0') 
    ? '62' + cleanPhone.slice(1) 
    : cleanPhone;
  
  return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(text)}`;
}

export function formatDateString(dateStr: string): string {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  } catch {
    return dateStr;
  }
}

export function getDirectImageUrl(url?: string): string | undefined {
  if (!url) return undefined;
  
  // Clean up whitespace or quotes that might be parsed from Spreadsheet cell
  let cleanUrl = url.trim().replace(/^["']|["']$/g, '');
  if (!cleanUrl) return undefined;

  // Check if it is a Google Drive link
  // e.g., https://drive.google.com/file/d/1A2B3C_4D5E/view?usp=sharing
  // or https://drive.google.com/open?id=1A2B3C_4D5E
  let fileId = '';
  const dRegex = /\/file\/d\/([a-zA-Z0-9_-]+)/;
  const idRegex = /[?&]id=([a-zA-Z0-9_-]+)/;
  
  const dMatch = cleanUrl.match(dRegex);
  const idMatch = cleanUrl.match(idRegex);
  
  if (dMatch && dMatch[1]) {
    fileId = dMatch[1];
  } else if (idMatch && idMatch[1]) {
    fileId = idMatch[1];
  }
  
  if (fileId) {
    // Return reliable Google Drive thumbnail or direct content link
    return `https://lh3.googleusercontent.com/d/${fileId}`;
  }
  
  return cleanUrl;
}

import { ComersAccount } from '../types/bluetooth';

export const encodeComersData = (account: ComersAccount): string => {
  return `COMERS|${account.user.trim()}|${account.pass.trim()}|${account.extra.trim()}`;
};

export const decodeComersData = (data: string): ComersAccount => {
  if (!data.startsWith('COMERS|')) return { user: '', pass: '', extra: '', valid: false };
  const parts = data.split('|');
  return {
    user: parts[1] || '',
    pass: parts[2] || '',
    extra: parts.slice(3).join('|') || '',
    valid: parts.length >= 3
  };
};
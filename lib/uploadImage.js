const fetch = require('node-fetch');
const axios = require('axios');
const FormData = require('form-data');
const { fromBuffer } = require('file-type');

const ziaCdn = async (buffer) => {
  const { ext } = await fromBuffer(buffer) || {};
  const form = new FormData();
  form.append('file', buffer, `upload.${ext || 'bin'}`);
  const res = await fetch('https://cdn.upload.ziaul.biz.id/api/upload', {
    method: 'POST',
    body: form,
    headers: form.getHeaders()
  });
  const json = await res.json();
  if (!res.ok || !json?.success) throw new Error(json?.message || `HTTP ${res.status}`);
  return json.direct || json.url || '';
};

const tele = async (buffer) => {
  const { ext } = await fromBuffer(buffer);
  let form = new FormData();
  form.append('file', buffer, 'tmp.' + ext);
  let res = await fetch('https://telegra.ph/upload?source=bugtracker', {
    method: 'POST',
    body: form
  });
  let img = await res.json();
  if (img.error) throw img.error;
  return 'https://telegra.ph' + img[0].src;
};

const ugu = async (buffer) => {
  const { ext } = await fromBuffer(buffer);
  let form = new FormData();
  form.append("files[]", buffer, "tmp." + ext);
  let up = await fetch("https://uguu.se/upload", {
    method: "POST",
    body: form,
    headers: {
      "User-Agent": "Mozilla/5.0 (Linux; Android 10; Mobile)"
    }
  });
  let res = await up.json();
  return res.files?.[0]?.url || "";
};

const catbox = async (buffer) => {
  const { ext } = await fromBuffer(buffer) || {};
  const form = new FormData();
  form.append('reqtype', 'fileupload');
  form.append('fileToUpload', buffer, `file.${ext || 'bin'}`);
  const res = await axios.post('https://catbox.moe/user/api.php', form, {
    headers: form.getHeaders(),
    maxBodyLength: Infinity
  });
  return res.data;
};

module.exports = async (buffer) => {
  const { mime } = await fromBuffer(buffer) || {};
  try {
    const url = await ziaCdn(buffer);
    if (url) return url;
  } catch {}
  if (mime?.startsWith('image/')) {
    try { return await tele(buffer); } catch {}
    try { return await ugu(buffer); } catch {}
  }
  if (mime?.startsWith('video/')) {
    try { return await ugu(buffer); } catch {}
  }
  try { return await catbox(buffer); } catch {}
  return null;
};

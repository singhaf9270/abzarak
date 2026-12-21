self.onmessage = async (event: MessageEvent<{ buffer: ArrayBuffer; algorithm: string }>) => {
  try {
    const { buffer, algorithm } = event.data;
    self.postMessage({ type: 'progress', percent: 35 });
    const digest = await crypto.subtle.digest(algorithm, buffer);
    self.postMessage({ type: 'progress', percent: 85 });
    const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
    self.postMessage({ type: 'done', hex });
  } catch (err) {
    self.postMessage({ type: 'error', message: err instanceof Error ? err.message : 'خطای محاسبه هش در Worker' });
  }
};

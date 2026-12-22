const input = document.getElementById('input');
const output = document.getElementById('output');
const status = document.getElementById('status');
const button = document.getElementById('run');
let sample;
try {
  const response = await fetch('/api/sample');
  if (!response.ok) throw new Error('Sample request failed.');
  const data = await response.json(); sample = data.input;
  document.title = data.title; document.getElementById('title').textContent = data.title;
  input.value = JSON.stringify(sample, null, 2); status.textContent = 'Ready to run.';
} catch (error) { status.textContent = error.message; button.disabled = true; }
document.getElementById('reset').addEventListener('click', () => { if (sample) input.value = JSON.stringify(sample, null, 2); });
button.addEventListener('click', async () => {
  button.disabled = true; status.textContent = 'Running…';
  try {
    const payload = JSON.parse(input.value);
    const response = await fetch('/api/run', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    const data = await response.json();
    output.textContent = JSON.stringify(data, null, 2);
    status.textContent = response.ok ? 'Complete.' : 'Check your input.';
  } catch (error) { status.textContent = error.message; }
  finally { button.disabled = false; }
});

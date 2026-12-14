(async () => {
  let f = {}; try { f = await (await fetch('./flags.json', {cache:'no-store'})).json(); } catch (e) {}
  let id = localStorage.getItem('loop_vid');
  if (!id) { id = Math.random().toString(36).slice(2); try { localStorage.setItem('loop_vid', id); } catch (e) {} }
  const bucket = [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 100;
  const q = new URLSearchParams(location.search).get('flag');
  window.LOOP_FLAGS = { on: (name) => q === name || (!!f[name] && f[name].on && bucket < (f[name].rollout ?? 100)) };
})();

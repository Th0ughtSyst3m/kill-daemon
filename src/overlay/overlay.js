async function fetchJson(url) {
	const r = await fetch(url, { cache: 'no-store' })
	return r.json()
}
function ageStr(now, ts) {
	const d = Math.max(0, Math.floor(now - ts))
	return d < 60 ? `${d}s ago` : `${Math.floor(d / 60)}m ago`
}
async function tick() {
	try {
		const res = await fetchJson('/api/deaths')
		const { data, now } = res
		const el = document.getElementById('list')
		el.innerHTML = ''
		data
			.slice()
			.reverse()
			.forEach((rec) => {
				const ago = ageStr(now, rec.timestamp)
				el.insertAdjacentHTML(
					'beforeend',
					`
          <div class="entry mono">
            <span>(${ago})</span>
            <span> <span class="red">${rec.victim}</span> killed by <span class="green">${rec.killer}</span> using ${rec.weapon} (${rec.damage}) in ${rec.zone}</span>
          </div>
        `
				)
			})
	} catch (e) {
		// ignore
	} finally {
		setTimeout(tick, 500)
	}
}
tick()

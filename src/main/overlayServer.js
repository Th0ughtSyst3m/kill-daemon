const express = require('express')

function startOverlayServer({ db, config }) {
	const app = express()

	app.get('/api/deaths', (req, res) => {
		const max = Number(req.query.max ?? config.get('overlay_max_entries'))
		const secs = Number(req.query.secs ?? config.get('overlay_time_window'))
		const pvpOnly = (req.query.pvp ?? '0') === '1' || config.get('pvp_only')
		const data = db.recentDeathsSince({ seconds: secs, limit: max, pvpOnly })
		res.json({ data, now: Date.now() / 1000 })
	})

	app.use(
		'/overlay',
		express.static(require('path').join(__dirname, '../overlay'))
	)

	const server = app.listen(17800, () => {})
	return () => server.close()
}

module.exports = { startOverlayServer }

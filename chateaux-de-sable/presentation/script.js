// La marée au curseur : 23 photos d'une même partie, chargées quand la section approche.
(() => {
  const bloc = document.querySelector('[data-maree]')
  if (!bloc) return
  // Phase, secondes restantes et part du château encore debout, relevées pendant la partie.
  const RELEVES = [[0, 76, 100], [0, 71, 100], [0, 66, 100], [0, 62, 100], [0, 57, 100], [0, 52, 100], [0, 48, 100], [0, 43, 100], [0, 38, 100], [0, 34, 100], [0, 29, 100], [0, 24, 100], [0, 20, 100], [0, 15, 99], [0, 10, 98], [0, 6, 95], [0, 1, 94], [1, 26, 90], [1, 22, 87], [1, 17, 87], [1, 12, 84], [1, 8, 81], [1, 3, 79]]
  const image = bloc.querySelector('img')
  const releve = bloc.querySelector('.releve')
  const etiquette = bloc.querySelector('.curseur')
  const curseur = etiquette.querySelector('input')
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches
  const photos = []
  const dossier = image.src.replace(/[^/]*$/, '')
  const T = document.documentElement.lang === 'en' ? ['The sea is rising', 'High tide', 'Castle standing: ', '%'] : ['La mer monte', 'Pleine mer', 'Château debout à ', ' %']
  let pret = false
  let enVue = false
  let jouee = calme
  let anime = 0

  const montrer = (n) => {
    const [phase, reste, debout] = RELEVES[n - 1]
    const texte = `${T[phase]} ${Math.floor(reste / 60)}:${String(reste % 60).padStart(2, '0')}`
    if (photos[n - 1]) image.src = photos[n - 1].src
    releve.innerHTML = `<b>${texte}</b> ${T[2]}${debout}${T[3]}`
    curseur.value = n
    curseur.style.setProperty('--part', `${((n - 1) / 22) * 100}%`)
    curseur.setAttribute('aria-valuetext', `${texte}, ${T[2].toLowerCase()}${debout}${T[3]}`)
  }
  const jouer = () => {
    if (jouee || !pret || !enVue) return
    jouee = true
    let n = 1
    anime = setInterval(() => { if (n >= 23) return arreter(); montrer(++n) }, 190)
  }
  const arreter = () => { clearInterval(anime); anime = 0 }

  const charger = async () => {
    await Promise.all(RELEVES.map(async (_, i) => {
      const p = new Image()
      p.src = `${dossier}${String(i + 1).padStart(2, '0')}.webp`
      await p.decode()
      photos[i] = p
    }))
    releve.hidden = etiquette.hidden = false
    montrer(1)
    pret = true
    jouer()
  }
  curseur.addEventListener('input', () => { jouee = true; arreter(); montrer(Number(curseur.value)) })
  curseur.addEventListener('pointerdown', () => { jouee = true; arreter() })

  new IntersectionObserver((e, o) => {
    if (!e[0].isIntersecting) return
    o.disconnect()
    charger().catch(() => {}) // Sans les photos, la première reste affichée avec sa légende.
  }, { rootMargin: '900px' }).observe(bloc)

  // Une seule fois, quand la photo est bien en vue et les autres chargées, la mer monte toute seule.
  new IntersectionObserver((e) => { enVue = e[0].isIntersecting; jouer() }, { threshold: 0.5 }).observe(bloc.querySelector('.maree-image'))
})()

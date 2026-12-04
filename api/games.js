const artwork = {
  "2394526627": "https://tr.rbxcdn.com/180DAY-b6e10301ceaf51ebca5a6b528840a817/768/432/Image/Png/noFilter",
  "2455480257": "https://tr.rbxcdn.com/180DAY-aa6956f85cf55a6f006ad2e12cd68006/768/432/Image/Png/noFilter",
  "3152251644": "https://tr.rbxcdn.com/180DAY-597578957721e71a2b5661e8cad6e6ac/768/432/Image/Png/noFilter",
  "3532820968": "https://tr.rbxcdn.com/180DAY-7fe3aff892692076928478e40d928aa6/768/432/Image/Png/noFilter",
  "4090240276": "https://tr.rbxcdn.com/180DAY-7495098f61f23502b17a01f8f34f2c01/768/432/Image/Png/noFilter",
  "9819211642": "https://tr.rbxcdn.com/180DAY-7ba33b53f994ed0c05e9b8cd7ac58375/768/432/Image/Png/noFilter"
};
module.exports = async function games(req, res) {
  try {
    const ids = Object.keys(artwork).join(',');
    const response = await fetch('https://games.roblox.com/v1/games?universeIds=' + ids, {signal: AbortSignal.timeout(6500)});
    if (!response.ok) throw new Error('Roblox request failed');
    const {data} = await response.json();
    const games = data.filter(game => game.creator?.type === 'Group' && game.creator.id === 4295060)
      .sort((a,b) => b.playing - a.playing)
      .map(game => ({name:game.name, place:game.rootPlaceId, playing:game.playing, visits:game.visits, image:artwork[game.id]}));
    res.setHeader('Cache-Control', 's-maxage=120, stale-while-revalidate=60');
    res.status(200).json(games);
  } catch {
    res.status(503).json({error:'Game stats temporarily unavailable'});
  }
};
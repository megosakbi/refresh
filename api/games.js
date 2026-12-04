const snapshot=[
  {
    "name": "Prison Brainrot Tycoon",
    "place": 83036420328469,
    "playing": 19,
    "visits": 4196741,
    "universe": 9594765306,
    "image": "https://tr.rbxcdn.com/180DAY-9bfede6e5776565062795fc08a1e210e/500/280/Image/Jpeg/noFilter",
    "icon": "https://tr.rbxcdn.com/180DAY-622c7e8c4e331ab9fb96a7e9035a3661/150/150/Image/Webp/noFilter"
  },
  {
    "name": "Hungry Heads: Eat & Grow!",
    "place": 98874744296587,
    "playing": 0,
    "visits": 43150,
    "universe": 10772428319,
    "image": "https://tr.rbxcdn.com/180DAY-fe5c51fdce5048e26293c7d60d2c6d50/500/280/Image/Jpeg/noFilter"
  },
  {
    "name": "Coconut Incremental",
    "place": 118399723370181,
    "playing": 0,
    "visits": 53272,
    "universe": 9875074187,
    "image": "https://tr.rbxcdn.com/180DAY-f65aa5e157ec1de60c07693aa78b55f4/500/280/Image/Jpeg/noFilter"
  },
  {
    "name": "Summer Village Tycoon",
    "place": 116381274402206,
    "playing": 1,
    "visits": 396117,
    "universe": 9824005880,
    "image": "https://tr.rbxcdn.com/180DAY-473764741b5b56fc2c76597c1437a5bb/500/280/Image/Jpeg/noFilter"
  },
  {
    "name": "Zombie Hunters Survival",
    "place": 71762966524641,
    "playing": 0,
    "visits": 88373,
    "universe": 10060264302,
    "image": "https://tr.rbxcdn.com/180DAY-2d52dcbede5b2c27d5ce66ea6f3e53c1/500/280/Image/Jpeg/noFilter",
    "icon": "https://tr.rbxcdn.com/180DAY-0c3ea398146e51b9508b45ffc5d76322/150/150/Image/Webp/noFilter"
  }
];
const groupId=586425073;
async function get(url){const response=await fetch(url,{signal:AbortSignal.timeout(6500)});if(!response.ok)throw new Error('Roblox request failed');return response.json()}
module.exports=async function games(req,res){
  try{
    const ids=snapshot.map(g=>g.universe).join(',');
    const [stats,art]=await Promise.allSettled([
      get('https://games.roblox.com/v1/games?universeIds='+ids),
      get('https://thumbnails.roblox.com/v1/games/multiget/thumbnails?universeIds='+ids+'&countPerUniverse=1&defaults=false&size=768x432&format=Png&isCircular=false')
    ]);
    if(stats.status!=='fulfilled')throw Error('Stats unavailable');
    const thumbs=art.status==='fulfilled'?art.value.data||[]:[];
    const verified=stats.value.data.filter(g=>g.creator?.type==='Group'&&g.creator.id===groupId);
    const rows=snapshot.flatMap(s=>{const game=verified.find(g=>g.id===s.universe);if(!game)return [];const thumbnail=thumbs.find(t=>Number(t.universeId)===s.universe)?.thumbnails?.find(t=>t.state==='Completed'&&typeof t.imageUrl==='string'&&/^https:\/\/[^/]*\.rbxcdn\.com\//.test(t.imageUrl));return [{...s,name:game.name,place:game.rootPlaceId,playing:game.playing,visits:game.visits,image:thumbnail?.imageUrl||s.image}]});
    res.setHeader('Cache-Control','s-maxage=120, stale-while-revalidate=60');res.status(200).json(rows);
  }catch{res.status(503).json({error:'Game stats temporarily unavailable'})}
};
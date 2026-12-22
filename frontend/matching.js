// A match requires a shared skill in BOTH directions.
function rankMatches(me, peers) {
  const overlap = (skills, other) => {
    const keys = new Set(other.map(s => s.trim().toLowerCase()));
    return skills.filter(s => keys.has(s.trim().toLowerCase()));
  };
  return peers.filter(p => p.discoverable && String(p._id) !== String(me._id))
    .map(p => ({
      name: p.name,
      learn: overlap(me.skillsWanted, p.skillsOffered),
      teach: overlap(me.skillsOffered, p.skillsWanted)
    }))
    .filter(p => p.learn.length && p.teach.length)
    .sort((a,b) => (b.learn.length+b.teach.length)-(a.learn.length+a.teach.length) || a.name.localeCompare(b.name))
    .slice(0,30);
}
if (typeof module !== "undefined") module.exports = rankMatches;

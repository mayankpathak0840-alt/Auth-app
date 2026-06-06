async function getHome(req, res) {
  // auth middleware sets req.user
  return res.json({
    message: 'Home data',
    user: {
      id: req.user.id,
      name: req.user.name
    }
  });
}

module.exports = { getHome };


router.get("/", async (req, res) => {
  const { status } = req.query;
  const events = await Event.find(status ? { status } : {});
  res.json(events);
});

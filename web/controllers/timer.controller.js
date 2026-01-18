import Timer from "../models/Timer.js";

export const createTimer = async (req, res) => {
  const session = res.locals.shopify.session;

  const timer = new Timer({
    shop: session.shop,
    ...req.body,
    startDate: new Date(req.body.startDate),
    endDate: new Date(req.body.endDate),
    isActive: true,
  });

  await timer.save();
  res.json(timer);
};

export const getTimers = async (req, res) => {
  const session = res.locals.shopify.session;
  const timers = await Timer.find({ shop: session.shop }).sort({
    createdAt: -1,
  });
  res.json(timers);
};

export const deleteTimer = async (req, res) => {
  const session = res.locals.shopify.session;
  await Timer.findOneAndDelete({
    _id: req.params.id,
    shop: session.shop,
  });
  res.json({ success: true });
};

export const toggleTimer = async (req, res) => {
  const session = res.locals.shopify.session;
  const timer = await Timer.findOneAndUpdate(
    { _id: req.params.id, shop: session.shop },
    { isActive: req.body.isActive },
    { new: true }
  );
  res.json(timer);
};

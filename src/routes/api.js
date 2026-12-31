const router = require("express").Router();
const api = require("../controllers/api");
router.post("/check", api.check);
router.post("/rate", api.rate);
router.post("/game", api.game);
router.post("/quotes", api.quote);
module.exports = router;

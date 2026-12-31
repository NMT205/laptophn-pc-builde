const router = require("express").Router();
router.get("/", require("../controllers/builder").page);
module.exports = router;

const router = require("express").Router();
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");
const adminController = require("../controllers/admin.controller");

router.get("/users", auth, role("admin"), adminController.getUsers);
router.patch("/users/:id/role", auth, role("admin"), adminController.updateRole);

module.exports = router;

import app from "./app.js";

if (process.env.NODE_ENV !== "test") {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`ShopNest API running on http://localhost:${PORT}`);
  });
}

export default app;

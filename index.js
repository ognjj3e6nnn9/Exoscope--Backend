export default function handler(req, res) {
  console.log(req.body); // Polar šalje podatke, vidi ih ovde
  res.status(200).json({ received: true });
}

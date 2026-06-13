export function adminTest(req, res) {
  return res.status(200).json({ message: 'Admin Access Granted' });
}

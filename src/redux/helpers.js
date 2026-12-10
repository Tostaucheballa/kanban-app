export function withoutPassword(user) {
  const copy = { ...user };
  delete copy.password;
  return copy;
}
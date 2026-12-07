const logoModules = import.meta.glob('../assets/valorant-logo.{svg,png,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

const valorantLogo =
  logoModules['../assets/valorant-logo.svg'] ??
  logoModules['../assets/valorant-logo.webp'] ??
  logoModules['../assets/valorant-logo.png'] ??
  ''

export { valorantLogo }

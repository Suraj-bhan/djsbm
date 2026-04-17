export const colorThemes = {
  rainbow: {
    primary: '#ff0080',
    secondary: '#00ff80',
    tertiary: '#0080ff',
    ambient: 0.3,
    lights: [
      { position: [10, 10, 10], color: '#ff0080', intensity: 1 },
      { position: [-10, -10, -10], color: '#00ff80', intensity: 1 },
      { position: [0, 10, -10], color: '#0080ff', intensity: 0.8 }
    ]
  },
  neon: {
    primary: '#00ffff',
    secondary: '#ff00ff',
    tertiary: '#ffff00',
    ambient: 0.2,
    lights: [
      { position: [10, 10, 10], color: '#00ffff', intensity: 1.2 },
      { position: [-10, -10, -10], color: '#ff00ff', intensity: 1.2 }
    ]
  },
  fire: {
    primary: '#ff4500',
    secondary: '#ff8c00',
    tertiary: '#ffff00',
    ambient: 0.3,
    lights: [
      { position: [10, 10, 10], color: '#ff4500', intensity: 1.5 },
      { position: [-10, -10, -10], color: '#ff8c00', intensity: 1 }
    ]
  },
  ocean: {
    primary: '#00ced1',
    secondary: '#1e90ff',
    tertiary: '#4169e1',
    ambient: 0.4,
    lights: [
      { position: [10, 10, 10], color: '#00ced1', intensity: 1 },
      { position: [-10, -10, -10], color: '#1e90ff', intensity: 0.8 }
    ]
  },
  purple: {
    primary: '#9400d3',
    secondary: '#8b00ff',
    tertiary: '#da70d6',
    ambient: 0.3,
    lights: [
      { position: [10, 10, 10], color: '#9400d3', intensity: 1.2 },
      { position: [-10, -10, -10], color: '#da70d6', intensity: 0.8 }
    ]
  },
  mono: {
    primary: '#ffffff',
    secondary: '#cccccc',
    tertiary: '#999999',
    ambient: 0.5,
    lights: [
      { position: [10, 10, 10], color: '#ffffff', intensity: 1 },
      { position: [-10, -10, -10], color: '#ffffff', intensity: 0.5 }
    ]
  }
};

export function getColorForIndex(theme, index, total) {
  const themeData = colorThemes[theme] || colorThemes.rainbow;
  const ratio = index / total;

  if (theme === 'rainbow') {
    const hue = ratio * 360;
    return `hsl(${hue}, 100%, 60%)`;
  }

  if (ratio < 0.33) return themeData.primary;
  if (ratio < 0.66) return themeData.secondary;
  return themeData.tertiary;
}

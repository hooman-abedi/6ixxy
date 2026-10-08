const FLAVOR_COLORS: Record<string, string> = {
    "blue razz": "#3FA7FF",
    mango: "#FFB23F",
    watermelon: "#FF3F6B",
    mint: "#3FF2D0",
    menthol: "#3FF2D0",
    grape: "#A463FF",
    strawberry: "#FF4D6D",
    peach: "#FFA68A",
    lemon: "#F5E663",
    lime: "#8CFF3F",
    apple: "#8CFF3F",
    cola: "#C9A24B",
    tobacco: "#B08968",
  };
  
  export function getFlavorColor(flavor: string): string {
    const key = flavor.toLowerCase();
    for (const [name, color] of Object.entries(FLAVOR_COLORS)) {
      if (key.includes(name)) return color;
    }
    return "#A8A6AE";
  }
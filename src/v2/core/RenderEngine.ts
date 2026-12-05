import type {
  BrushLayer,
  EllipseLayer,
  EraserLayer,
  Filter,
  Layer,
  LineLayer,
  PenLayer,
  PolygonLayer,
  RectangleLayer,
  Shadow,
  TextLayer,
} from "./CoreTypes.js";

class RenderEngine {
  static render(canvas: HTMLCanvasElement | null, layers: Layer[]) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not find CanvasRenderingContext2D!");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    layers.forEach((layer) => {
      if (!layer.visible) return;
      this.applyShadow(ctx, layer.shadow);
      this.applyFilter(ctx, layer.filter);
      const layerType = layer.type;
      switch (layerType) {
        case "brush":
          this.renderBrush(ctx, layer as BrushLayer);
          break;
        case "ellipse":
          this.renderEllipse(ctx, layer as EllipseLayer);
          break;
        case "eraser":
          this.renderEraser(ctx, layer as EraserLayer);
          break;
        case "line":
          this.renderLine(ctx, layer as LineLayer);
          break;
        case "pen":
          this.renderPen(ctx, layer as PenLayer);
          break;
        case "polygon":
          this.renderPolygon(ctx, layer as PolygonLayer);
          break;
        case "rectangle":
          this.renderRectangle(ctx, layer as RectangleLayer);
          break;
        case "text":
          this.renderText(ctx, layer as TextLayer);
          break;
        default:
          throw new Error("Layer type is not supported!");
      }
    });
  }

  static applyShadow(ctx: CanvasRenderingContext2D, shadow: Shadow) {
    ctx.shadowBlur = shadow.blur;
    ctx.shadowColor = shadow.color;
    ctx.shadowOffsetX = shadow.offsetX;
    ctx.shadowOffsetY = shadow.offsetY;
  }

  static applyFilter(ctx: CanvasRenderingContext2D, filter: Filter) {
    ctx.filter = `
        grayscale(${filter.grayscale}%) 
        brightness(${filter.brightness}%) 
        contrast(${filter.contrast}%) 
        blur(${filter.blur}px) 
        hue-rotate(${filter.hueRotate}deg) 
        saturate(${filter.saturate}%) 
        sepia(${filter.sepia}%) 
        opacity(${filter.opacity}%)
    `;
  }

  private static renderBrush(ctx: CanvasRenderingContext2D, layer: BrushLayer) {
    const { lineWidth, strokeColor, lineJoin, lineCap, points } = layer;
    const firstPoint = points[0];
    if (!firstPoint) return;
    ctx.beginPath();
    ctx.moveTo(firstPoint.x, firstPoint.y);
    points.slice(1).forEach((point) => ctx.lineTo(point.x, point.y));
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = lineJoin;
    ctx.lineCap = lineCap;
    ctx.strokeStyle = strokeColor;
    ctx.stroke();
    ctx.closePath();
  }

  private static renderEllipse(
    ctx: CanvasRenderingContext2D,
    layer: EllipseLayer,
  ) {
    const { x, y, width, height, fillColor, strokeColor, lineWidth } = layer;
    ctx.beginPath();
    ctx.ellipse(
      x + width / 2,
      y + height / 2,
      width / 2,
      height / 2,
      0,
      0,
      Math.PI * 2,
    );
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = strokeColor;
    ctx.stroke();
    ctx.fillStyle = fillColor;
    ctx.fill();
    ctx.closePath();
  }

  private static renderEraser(
    ctx: CanvasRenderingContext2D,
    layer: EraserLayer,
  ) {
    const { lineWidth, lineCap, lineJoin, points } = layer;
    const firstPoint = points[0];
    if (!firstPoint) return;
    ctx.beginPath();
    ctx.moveTo(firstPoint.x, firstPoint.y);
    points.slice(1).forEach((point) => ctx.lineTo(point.x, point.y));
    ctx.lineWidth = lineWidth;
    ctx.lineCap = lineCap;
    ctx.lineJoin = lineJoin;
    ctx.strokeStyle = "rgba(0, 0, 0, 0)";
    ctx.stroke();
    ctx.closePath();
  }

  private static renderLine(ctx: CanvasRenderingContext2D, layer: LineLayer) {
    const { sx, sy, ex, ey, lineWidth, strokeColor } = layer;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = strokeColor;
    ctx.stroke();
    ctx.closePath();
  }

  private static renderPen(ctx: CanvasRenderingContext2D, layer: PenLayer) {
    const { lineCap, lineJoin, lineWidth, strokeColor, points } = layer;
    const firstPoint = points[0];
    if (!firstPoint) return;
    ctx.beginPath();
    ctx.moveTo(firstPoint.x, firstPoint.y);
    points.slice(1).forEach((point, index) => {
      const prev = points[index]!;
      if (prev.handleOut || point.handleIn) {
        ctx.bezierCurveTo(
          prev.handleOut?.x ?? prev.x,
          prev.handleOut?.y ?? prev.y,
          point.handleIn?.x ?? point.x,
          point.handleIn?.y ?? point.y,
          point.x,
          point.y,
        );
      } else ctx.lineTo(point.x, point.y);
    });
    ctx.lineWidth = lineWidth;
    ctx.lineCap = lineCap;
    ctx.lineJoin = lineJoin;
    ctx.strokeStyle = strokeColor;
    ctx.stroke();
    ctx.closePath();
  }

  private static renderPolygon(
    ctx: CanvasRenderingContext2D,
    layer: PolygonLayer,
  ) {
    const { fillColor, lineWidth, strokeColor, points } = layer;
    const firstPoint = points[0];
    if (!firstPoint) return;
    ctx.beginPath();
    ctx.moveTo(firstPoint.x, firstPoint.y);
    points.slice(1).forEach((point) => ctx.lineTo(point.x, point.y));
    ctx.lineTo(firstPoint.x, firstPoint.y);
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = strokeColor;
    ctx.stroke();
    ctx.fillStyle = fillColor;
    ctx.fill();
    ctx.closePath();
  }

  private static renderRectangle(
    ctx: CanvasRenderingContext2D,
    layer: RectangleLayer,
  ) {
    const { fillColor, height, lineWidth, strokeColor, width, x, y } = layer;
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = strokeColor;
    ctx.strokeRect(x, y, width, height);
    ctx.fillStyle = fillColor;
    ctx.fillRect(x, y, width, height);
  }

  private static renderText(ctx: CanvasRenderingContext2D, layer: TextLayer) {
    const {
      fillColor,
      fontFamily,
      fontSize,
      strokeColor,
      strokeWidth,
      value,
      x,
      y,
    } = layer;
    ctx.font = `${fontSize}px ${fontFamily}`;
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = strokeColor;
    ctx.strokeText(value, x, y);
    ctx.fillStyle = fillColor;
    ctx.fillText(value, x, y);
  }
}

export default RenderEngine;

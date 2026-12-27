// swift tools/intake.swift <out folder> <file> …
// Turns PDFs and photos into upright JPEG pages, and prints one JSON line per page:
// the picture, where it came from, and the numbers printed near its top and bottom edge.
// Everything happens on this Mac, with what macOS already has.
import AppKit
import PDFKit
import Vision

let longSide: CGFloat = 1800
let out = URL(fileURLWithPath: CommandLine.arguments[1])

struct Page { let image: CGImage; let source: String; let page: Int }

func draw(_ size: CGSize, _ paint: (CGContext) -> Void) -> CGImage {
  let c = CGContext(data: nil, width: Int(size.width), height: Int(size.height), bitsPerComponent: 8, bytesPerRow: 0,
                    space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
  c.setFillColor(.white); c.fill(CGRect(origin: .zero, size: size)); c.interpolationQuality = .high
  paint(c)
  return c.makeImage()!
}

func pages(of file: URL) -> [Page] {
  let name = file.lastPathComponent
  if file.pathExtension.lowercased() == "pdf" {
    guard let doc = PDFDocument(url: file) else { return [] }
    return (0..<doc.pageCount).compactMap { i in
      guard let p = doc.page(at: i) else { return nil }
      let b = p.bounds(for: .cropBox), turned = p.rotation % 180 != 0
      let w = turned ? b.height : b.width, h = turned ? b.width : b.height, k = longSide / max(w, h)
      let image = draw(CGSize(width: w * k, height: h * k)) { c in c.scaleBy(x: k, y: k); p.draw(with: .cropBox, to: c) }
      return Page(image: image, source: name, page: i + 1)
    }
  }
  // The thumbnail call also turns the photo the way the phone was held. Place and time are not copied.
  guard let s = CGImageSourceCreateWithURL(file as CFURL, nil),
        let image = CGImageSourceCreateThumbnailAtIndex(s, 0, [kCGImageSourceCreateThumbnailFromImageAlways: true,
          kCGImageSourceCreateThumbnailWithTransform: true, kCGImageSourceThumbnailMaxPixelSize: Int(longSide)] as CFDictionary) else { return [] }
  return [Page(image: image, source: name, page: 1)]
}

func read(_ image: CGImage, _ level: VNRequestTextRecognitionLevel) -> [VNRecognizedTextObservation] {
  let r = VNRecognizeTextRequest()
  r.recognitionLevel = level; r.usesLanguageCorrection = false; r.recognitionLanguages = ["en-US"]
  try? VNImageRequestHandler(cgImage: image).perform([r])
  return r.results ?? []
}
func turn(_ image: CGImage, _ quarters: Int) -> CGImage {
  if quarters == 0 { return image }
  let w = CGFloat(image.width), h = CGFloat(image.height), size = quarters % 2 == 0 ? CGSize(width: w, height: h) : CGSize(width: h, height: w)
  return draw(size) { c in
    c.translateBy(x: size.width / 2, y: size.height / 2); c.rotate(by: -CGFloat(quarters) * .pi / 2)
    c.draw(image, in: CGRect(x: -w / 2, y: -h / 2, width: w, height: h))
  }
}
/// How much of the page reads as numbers and exercises this way up. The fast reader knows only upright characters, and
/// Hebrew is not read here at all; digits are the same in every book.
func upright(_ image: CGImage) -> Int {
  read(image, .fast).reduce(0) { sum, o in
    guard let t = o.topCandidates(1).first, t.confidence > 0.4,
          t.string.range(of: "^[0-9 ,.:+=x()-]{2,}$", options: .regularExpression) != nil else { return sum }
    return sum + t.string.count
  }
}

var n = 0
for path in CommandLine.arguments.dropFirst(2) {
  let list = pages(of: URL(fileURLWithPath: path))
  if list.isEmpty { FileHandle.standardError.write("could not open \(path)\n".data(using: .utf8)!); exit(1) }
  for p in list {
    n += 1
    // Turned only when another way up is clearly better. A page with few numbers stays as it came.
    let sure = (0..<4).map { upright(turn(p.image, $0)) }, best = sure.indices.max { sure[$0] < sure[$1] }!
    let use = sure[best] > sure[0] * 2 + 8 ? best : 0, image = turn(p.image, use), found = read(image, .accurate)
    let edge = found.compactMap { o -> [String: Any]? in
      let b = o.boundingBox, s = o.topCandidates(1).first?.string.trimmingCharacters(in: .whitespaces) ?? ""
      guard b.midY < 0.09 || b.midY > 0.93, let v = Int(s), v > 0, v < 1000 else { return nil }
      return ["n": v, "x": Double(b.midX), "y": Double(b.midY)]
    }
    let file = String(format: "p%03d.jpg", n)
    let jpeg = NSBitmapImageRep(cgImage: image).representation(using: .jpeg, properties: [.compressionFactor: 0.8])!
    try jpeg.write(to: out.appendingPathComponent(file))
    let line: [String: Any] = ["file": file, "source": p.source, "page": p.page, "turned": use * 90, "edge": edge]
    print(String(data: try JSONSerialization.data(withJSONObject: line, options: [.sortedKeys]), encoding: .utf8)!)
  }
}

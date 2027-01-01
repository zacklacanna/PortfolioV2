// Run on macOS with the model package followed by ten sample image paths.
import CoreML
import Vision

let arguments = CommandLine.arguments
guard arguments.count == 12 else {
    fatalError("Usage: swift scripts/benchmark-produce.swift model.mlpackage image1 ... image10")
}

let configuration = MLModelConfiguration()
configuration.computeUnits = .cpuOnly
let compiled = try MLModel.compileModel(at: URL(fileURLWithPath: arguments[1]))
defer { try? FileManager.default.removeItem(at: compiled) }
let model = try MLModel(contentsOf: compiled, configuration: configuration)
let vision = try VNCoreMLModel(for: model)
let images = try arguments.dropFirst(2).map { try Data(contentsOf: URL(fileURLWithPath: $0)) }

var timings: [Double] = []
for pass in 0...10 {
    for image in images {
        let start = DispatchTime.now().uptimeNanoseconds
        let handler = VNImageRequestHandler(data: image)
        let request = VNCoreMLRequest(model: vision)
        request.imageCropAndScaleOption = .centerCrop
        try handler.perform([request])
        let elapsed = DispatchTime.now().uptimeNanoseconds - start
        if pass == 0 {
            print((request.results?.first as? VNClassificationObservation)?.identifier ?? "No prediction")
        } else {
            timings.append(Double(elapsed) / 1_000_000)
        }
    }
}
timings.sort()
print("100 requests, median", (timings[49] + timings[50]) / 2, "ms, p95", timings[94], "ms")

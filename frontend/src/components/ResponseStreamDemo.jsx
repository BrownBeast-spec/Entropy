import React from 'react';
import { ResponseStream } from './ui/response-stream';

// Example 1: Typewriter Mode (Default)
export function ResponseStreamTypewriter() {
  const text = `This is a typewriter effect demonstration. The text appears character by character, creating a smooth typing animation. You can adjust the speed parameter to control how fast the text appears.`;

  return (
    <div className="w-full p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Typewriter Mode</h2>
      <ResponseStream
        textStream={text}
        mode="typewriter"
        speed={60}
        className="text-gray-700"
      />
    </div>
  );
}

// Example 2: Fade Mode
export function ResponseStreamFade() {
  const text = `This text is fading in word by word. The fade mode creates a smooth and elegant text reveal. You can customize the fadeDuration but also the segmentDelay to control the speed of the animation.`;

  return (
    <div className="w-full p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Fade Mode</h2>
      <ResponseStream
        textStream={text}
        mode="fade"
        speed={50}
        fadeDuration={800}
        segmentDelay={50}
        className="text-gray-700"
      />
    </div>
  );
}

// Example 3: With Completion Callback
export function ResponseStreamWithCallback() {
  const [completed, setCompleted] = React.useState(false);
  const text = `Watch for the completion indicator below. When the streaming animation completes, you'll see a message appear.`;

  return (
    <div className="w-full p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">With Completion Callback</h2>
      <ResponseStream
        textStream={text}
        mode="typewriter"
        speed={70}
        onComplete={() => setCompleted(true)}
        className="text-gray-700 mb-4"
      />
      {completed && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded text-green-700">
          ✓ Animation completed!
        </div>
      )}
    </div>
  );
}

// Example 4: Custom Element Type
export function ResponseStreamCustomElement() {
  const text = `This demonstrates using different HTML elements. By default it renders as a div, but you can specify any HTML element using the 'as' prop.`;

  return (
    <div className="w-full p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Custom Element (span)</h2>
      <ResponseStream
        textStream={text}
        mode="typewriter"
        speed={80}
        as="span"
        className="text-gray-700 inline"
      />
    </div>
  );
}

// Example 5: Fast Speed
export function ResponseStreamFast() {
  const text = `This is a very fast typewriter effect. Higher speed values (closer to 100) make the text appear almost instantly, while lower values (closer to 1) make it much slower.`;

  return (
    <div className="w-full p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Fast Speed (95)</h2>
      <ResponseStream
        textStream={text}
        mode="typewriter"
        speed={95}
        className="text-gray-700"
      />
    </div>
  );
}

// Example 6: Slow Speed
export function ResponseStreamSlow() {
  const text = `This is a slow typewriter effect for dramatic reveals.`;

  return (
    <div className="w-full p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Slow Speed (10)</h2>
      <ResponseStream
        textStream={text}
        mode="typewriter"
        speed={10}
        className="text-gray-700"
      />
    </div>
  );
}

// All Examples Combined
export function ResponseStreamDemoPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            ResponseStream Component Demo
          </h1>
          <p className="text-gray-600">
            Interactive text streaming animations for React applications
          </p>
        </div>

        <ResponseStreamTypewriter />
        <ResponseStreamFade />
        <ResponseStreamWithCallback />
        <ResponseStreamFast />
        <ResponseStreamSlow />
        <ResponseStreamCustomElement />
      </div>
    </div>
  );
}

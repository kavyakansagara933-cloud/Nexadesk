/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';

jest.mock('react-native-webrtc', () => {
  const { View } = require('react-native');

  return {
    MediaStream: jest.fn(),
    RTCIceCandidate: jest.fn(),
    RTCPeerConnection: jest.fn(),
    RTCSessionDescription: jest.fn(),
    RTCView: View,
  };
});

import App from '../App';

test('renders correctly', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer;

  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });

  expect(renderer!.toJSON()).not.toBeNull();
});
import React, { act } from 'react';
import { createRoot } from 'test-renderer';
import { ConfirmProvider, useConfirm } from '../src/context/ConfirmContext';

jest.mock('react-native', () => {
  const ReactLib = require('react');
  return {
    Alert: { alert: jest.fn() },
    Modal: ({ visible, children }) =>
      visible ? ReactLib.createElement('Modal', null, children) : null,
    Platform: { OS: 'ios' },
    StyleSheet: { create: (styles) => styles },
    Text: ({ children, ...props }) =>
      ReactLib.createElement('Text', props, children),
    View: ({ children, ...props }) =>
      ReactLib.createElement('View', props, children),
    TouchableOpacity: ({ children, ...props }) =>
      ReactLib.createElement('TouchableOpacity', props, children),
  };
});

jest.mock('@expo/vector-icons', () => ({
  Ionicons: (props) => {
    const ReactLib = require('react');
    return ReactLib.createElement('Ionicons', props);
  },
}));

function collectText(node, texts = []) {
  if (typeof node === 'string') {
    texts.push(node);
    return texts;
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) collectText(child, texts);
  }
  return texts;
}

describe('ConfirmProvider acknowledgement pop ups', () => {
  let confirmApi;

  function Consumer() {
    confirmApi = useConfirm();
    return null;
  }

  test('shows an action-specific modal pop up and dismisses when OK is pressed', async () => {
    const root = createRoot({ textComponentTypes: ['Text'] });
    await act(async () => {
      root.render(
        <ConfirmProvider>
          <Consumer />
        </ConfirmProvider>
      );
    });

    expect(root.container.queryAll((n) => n.type === 'Modal')).toHaveLength(0);

    await act(async () => {
      confirmApi.showAck({
        title: 'Task added',
        message: '"Pack books" added to Packing.',
        type: 'success',
      });
    });

    expect(root.container.queryAll((n) => n.type === 'Modal')).toHaveLength(1);
    const texts = collectText(root.container);
    expect(texts).toContain('Task added');
    expect(texts).toContain('"Pack books" added to Packing.');
    expect(texts).toContain('OK');

    const icon = root.container.queryAll((n) => n.type === 'Ionicons')[0];
    expect(icon.props.name).toBe('checkmark-circle');

    const okButton = root.container.queryAll(
      (n) => n.props?.testID === 'ack-ok-button'
    );
    expect(okButton).toHaveLength(1);
    await act(async () => {
      okButton[0].props.onPress();
    });

    expect(root.container.queryAll((n) => n.type === 'Modal')).toHaveLength(0);

    await act(async () => {
      root.unmount();
    });
  });

  test('uses the warning theme for failed actions', async () => {
    const root = createRoot({ textComponentTypes: ['Text'] });
    await act(async () => {
      root.render(
        <ConfirmProvider>
          <Consumer />
        </ConfirmProvider>
      );
    });

    await act(async () => {
      confirmApi.showAck({
        title: 'Login failed',
        message: 'Wrong password.',
        type: 'warning',
      });
    });

    const texts = collectText(root.container);
    expect(texts).toContain('Login failed');
    expect(texts).toContain('Wrong password.');
    const icon = root.container.queryAll((n) => n.type === 'Ionicons')[0];
    expect(icon.props.name).toBe('alert-circle');

    await act(async () => {
      root.unmount();
    });
  });
});

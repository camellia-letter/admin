import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import {
  PreviewHeroBlock,
  PreviewRsvpBlock,
  PreviewSnapUploadBlock,
  PreviewTransportBlock,
} from './PreviewBlocks';

const EMOJI = /\p{Extended_Pictographic}/u;

const theme = {
  colors: {
    primary: '#8b5a3c',
    secondary: '#d4c4b0',
    background: '#ffffff',
    text: '#333333',
    accent: '#c9a87c',
  },
  fontFamily: 'serif',
  borderRadius: '0.5rem',
};

const renderWithProvider = (ui: React.ReactElement) =>
  render(<MantineProvider>{ui}</MantineProvider>);

describe('PreviewBlocks 이모지 제거', () => {
  it('오시는 길·주차 안내는 web과 같은 primary 색 아이콘을 쓴다', () => {
    const { container } = renderWithProvider(
      <PreviewTransportBlock
        theme={theme}
        data={{
          items: [
            { type: 'subway', title: '지하철', description: '' },
            { type: 'bus', title: '버스', description: '' },
            { type: 'car', title: '자가용', description: '' },
            { type: 'shuttle', title: '셔틀', description: '' },
            { type: 'other', title: '기타', description: '' },
          ],
          parkingInfo: '지하 주차장',
        }}
      />,
    );

    expect(container.textContent).not.toMatch(EMOJI);
    ['train', 'bus', 'car', 'bus-stop', 'map-pin', 'parking'].forEach((name) => {
      const icon = container.querySelector(`.tabler-icon-${name}`);
      expect(icon).not.toBeNull();
      expect(icon).toHaveAttribute('stroke', theme.colors.primary);
      expect(icon).toHaveAttribute('width', '20');
    });
  });

  it('RSVP 선택지는 이모지 없는 텍스트다', () => {
    const { container, getByText } = renderWithProvider(
      <PreviewRsvpBlock theme={theme} data={{}} />,
    );

    expect(container.textContent).not.toMatch(EMOJI);
    expect(getByText('참석')).toBeInTheDocument();
    expect(getByText('불참')).toBeInTheDocument();
    expect(getByText('미정')).toBeInTheDocument();
  });

  it('메인 이미지·스냅 업로드 자리는 이모지 대신 아이콘을 쓴다', () => {
    const { container } = renderWithProvider(
      <>
        <PreviewHeroBlock theme={theme} data={{}} />
        <PreviewSnapUploadBlock theme={theme} data={{}} />
      </>,
    );

    expect(container.textContent).not.toMatch(EMOJI);
    expect(container.querySelector('.tabler-icon-photo')).not.toBeNull();
    expect(container.querySelector('.tabler-icon-camera')).not.toBeNull();
  });
});

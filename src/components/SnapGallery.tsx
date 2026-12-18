import { useState } from 'react';
import {
  Anchor,
  AspectRatio,
  Box,
  Button,
  Card,
  Center,
  Group,
  Image,
  Loader,
  Modal,
  Pagination,
  SimpleGrid,
  Stack,
  Text,
  Title,
  UnstyledButton,
} from '@mantine/core';
import { IconExternalLink, IconPhotoOff } from '@tabler/icons-react';
import { SNAP_PAGE_SIZE, useSnaps } from '@/hooks/useSnaps';
import type { SnapImage } from '@/types/snap';

interface SnapGalleryProps {
  invitationId: string;
}

// 대부분의 브라우저가 HEIC/HEIF를 <img>로 그리지 못한다
const UNPREVIEWABLE_MIME_TYPES = ['image/heic', 'image/heif'];

const formatUploadedAt = (value: string) =>
  new Date(value).toLocaleString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const getUploaderLabel = (snap: SnapImage) => snap.uploaderName || '이름 없음';

const SnapPlaceholder = ({ fileName }: { fileName: string }) => (
  <Center h="100%" bg="gray.1" px="xs">
    <Stack gap={4} align="center">
      <IconPhotoOff size={20} color="var(--mantine-color-gray-6)" aria-hidden />
      <Text size="xs" c="dimmed" ta="center" lineClamp={2}>
        {fileName}
      </Text>
    </Stack>
  </Center>
);

const SnapThumbnail = ({ snap, onOpen }: { snap: SnapImage; onOpen: () => void }) => {
  const [failed, setFailed] = useState(false);
  const previewable = !UNPREVIEWABLE_MIME_TYPES.includes(snap.mimeType) && !failed;

  return (
    <UnstyledButton
      onClick={onOpen}
      aria-label={`${getUploaderLabel(snap)}님이 올린 사진 크게 보기`}
      style={{ display: 'block' }}
    >
      <AspectRatio ratio={1}>
        {previewable ? (
          <Image
            src={snap.url}
            alt=""
            fit="cover"
            radius="sm"
            loading="lazy"
            onError={() => setFailed(true)}
          />
        ) : (
          <SnapPlaceholder fileName={snap.fileName} />
        )}
      </AspectRatio>
      <Text size="sm" fw={500} mt={6} truncate>
        {getUploaderLabel(snap)}
      </Text>
      <Text size="xs" c="dimmed">
        {formatUploadedAt(snap.createdAt)}
      </Text>
    </UnstyledButton>
  );
};

export const SnapGallery = ({ invitationId }: SnapGalleryProps) => {
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<SnapImage | null>(null);
  const { data, isLoading, isError, isFetching, refetch } = useSnaps(invitationId, page);

  const snaps = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / SNAP_PAGE_SIZE));

  const renderBody = () => {
    if (isLoading) {
      return (
        <Center py="xl">
          <Loader size="md" />
        </Center>
      );
    }

    if (isError) {
      return (
        <Stack align="center" gap="sm" py="xl">
          <Text c="red">스냅 사진을 불러오지 못했습니다</Text>
          <Button variant="default" size="xs" onClick={() => refetch()}>
            다시 시도
          </Button>
        </Stack>
      );
    }

    if (snaps.length === 0) {
      return (
        <Stack align="center" gap={4} py="xl">
          <Text c="dimmed">아직 올라온 사진이 없습니다</Text>
          <Text size="sm" c="dimmed">
            청첩장에 스냅 업로드 블록이 있으면 하객이 올린 사진이 여기에 표시됩니다
          </Text>
        </Stack>
      );
    }

    return (
      <Stack gap="md">
        <SimpleGrid
          cols={{ base: 2, sm: 3, md: 4 }}
          spacing="md"
          verticalSpacing="lg"
          style={{ opacity: isFetching ? 0.6 : 1 }}
        >
          {snaps.map((snap) => (
            <SnapThumbnail key={snap.id} snap={snap} onOpen={() => setSelected(snap)} />
          ))}
        </SimpleGrid>
        {totalPages > 1 && (
          <Group justify="center">
            <Pagination total={totalPages} value={page} onChange={setPage} size="sm" />
          </Group>
        )}
      </Stack>
    );
  };

  return (
    <Card shadow="sm" padding="lg" withBorder>
      <Group justify="space-between" mb="md">
        <Title order={2} size="h4">
          하객 스냅 사진
        </Title>
        {!isLoading && !isError && (
          <Text size="sm" c="dimmed">
            전체 {total}장
          </Text>
        )}
      </Group>

      {renderBody()}

      <Modal
        opened={selected !== null}
        onClose={() => setSelected(null)}
        title={selected ? `${getUploaderLabel(selected)} · ${formatUploadedAt(selected.createdAt)}` : ''}
        size="xl"
        centered
      >
        {selected && (
          <Stack gap="sm">
            {UNPREVIEWABLE_MIME_TYPES.includes(selected.mimeType) ? (
              <Box h={240}>
                <SnapPlaceholder fileName={selected.fileName} />
              </Box>
            ) : (
              <Image
                src={selected.url}
                alt={`${getUploaderLabel(selected)}님이 올린 사진`}
                fit="contain"
                mah="70vh"
              />
            )}
            <Group justify="space-between">
              <Text size="sm" c="dimmed" truncate style={{ flex: 1 }}>
                {selected.fileName}
              </Text>
              <Anchor href={selected.url} target="_blank" rel="noopener noreferrer" size="sm">
                <Group gap={4} wrap="nowrap">
                  원본 새 탭에서 열기
                  <IconExternalLink size={14} aria-hidden />
                </Group>
              </Anchor>
            </Group>
          </Stack>
        )}
      </Modal>
    </Card>
  );
};

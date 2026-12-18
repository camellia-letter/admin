import { Card, Text, SimpleGrid, Button, Box, Divider, Group, Stack, Tabs, Table, Pagination } from '@mantine/core';
import { IconEye, IconMessage, IconShare, IconUsers } from '@tabler/icons-react';
import type { IconProps } from '@tabler/icons-react';
import { useState } from 'react';
import type { ComponentType } from 'react';
import { useInvitationStats } from '@/hooks/useInvitations';
import { StatsSkeleton } from '@/components/Skeleton';
import { AppDialog } from '@/components/ui/AppDialog';
import type { Invitation } from '@camellia-letter/shared-types';
import { useQuery } from '@tanstack/react-query';
import { getShareLogs } from '@/api/invitations';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  invitation: Invitation;
}

export const StatsModal = ({ isOpen, onClose, invitation }: StatsModalProps) => {
  const { data: stats, isLoading } = useInvitationStats(invitation.id);
  const [activeTab, setActiveTab] = useState<string | null>('overview');
  const [currentPage, setCurrentPage] = useState(1);

  const { data: shareLogs, isLoading: isLoadingLogs } = useQuery({
    queryKey: ['shareLogs', invitation.id, currentPage],
    queryFn: () => getShareLogs(invitation.id, currentPage, 20),
    enabled: activeTab === 'shareLogs',
  });

  const footer = (
    <Button onClick={onClose} variant="light" color="gray" fullWidth>
      닫기
    </Button>
  );

  return (
    <AppDialog
      isOpen={isOpen}
      onClose={onClose}
      title={`${invitation.groomName} & ${invitation.brideName} 통계`}
      footer={footer}
    >
      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tabs.List>
          <Tabs.Tab value="overview">개요</Tabs.Tab>
          <Tabs.Tab value="shareLogs">공유 로그</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="overview" pt="md">
          {isLoading ? (
            <StatsSkeleton />
          ) : stats ? (
            <Card withBorder padding="lg" radius="lg">
              <Stack component="dl" gap="sm" m={0}>
                <StatRow icon={IconEye} label="조회" value={stats.viewCount} />
                <StatRow icon={IconShare} label="공유" value={stats.shareCount} />
                <StatRow icon={IconMessage} label="방명록" value={stats.guestbookCount} />
                <StatRow icon={IconUsers} label="참석 여부 응답" value={stats.rsvpStats.total} />
              </Stack>

              <Divider my="md" />

              <SimpleGrid component="dl" cols={3} m={0} aria-label="참석 여부 응답 내역">
                <RsvpCount label="참석" value={stats.rsvpStats.attending} color="var(--cl-color-leaf)" />
                <RsvpCount
                  label="불참"
                  value={stats.rsvpStats.notAttending}
                  color="var(--mantine-color-camellia-6)"
                />
                <RsvpCount label="미정" value={stats.rsvpStats.undecided} color="var(--cl-color-ink-muted)" />
              </SimpleGrid>

              <Group component="dl" justify="space-between" m={0} pt="md">
                <Text component="dt" size="sm" c="dimmed">
                  예상 참석 인원
                </Text>
                <Text component="dd" m={0} size="sm" fw={600} c="var(--cl-color-ink)">
                  {stats.rsvpStats.totalGuests.toLocaleString()}명
                </Text>
              </Group>
            </Card>
      ) : (
        <Box ta="center" py="xl">
          <Text c="dimmed">통계를 불러올 수 없습니다.</Text>
        </Box>
      )}
        </Tabs.Panel>

        <Tabs.Panel value="shareLogs" pt="md">
          {isLoadingLogs ? (
            <Box ta="center" py="xl">
              <Text c="dimmed">로딩 중...</Text>
            </Box>
          ) : shareLogs && shareLogs.items.length > 0 ? (
            <Stack gap="md">
              <Table striped highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>번호</Table.Th>
                    <Table.Th>공유 시간</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {shareLogs.items.map((log, index) => (
                    <Table.Tr key={log.id}>
                      <Table.Td>{(currentPage - 1) * 20 + index + 1}</Table.Td>
                      <Table.Td>{new Date(log.sharedAt).toLocaleString('ko-KR')}</Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
              {shareLogs.totalPages > 1 && (
                <Group justify="center">
                  <Pagination
                    total={shareLogs.totalPages}
                    value={currentPage}
                    onChange={setCurrentPage}
                  />
                </Group>
              )}
            </Stack>
          ) : (
            <Box ta="center" py="xl">
              <Text c="dimmed">공유 로그가 없습니다.</Text>
            </Box>
          )}
        </Tabs.Panel>
      </Tabs>
    </AppDialog>
  );
}

interface StatRowProps {
  icon: ComponentType<IconProps>;
  label: string;
  value: number;
}

const StatRow = ({ icon: Icon, label, value }: StatRowProps) => {
  return (
    <Group justify="space-between" wrap="nowrap">
      <Group component="dt" gap={8} wrap="nowrap">
        <Icon size={16} stroke={1.8} color="var(--cl-color-ink-muted)" aria-hidden />
        <Text span size="sm" c="dimmed">
          {label}
        </Text>
      </Group>
      <Text component="dd" m={0} fw={600} c="var(--cl-color-ink)">
        {value.toLocaleString()}
      </Text>
    </Group>
  );
};

const RsvpCount = ({ label, value, color }: { label: string; value: number; color: string }) => {
  return (
    <Box>
      <Text component="dt" size="xs" c="dimmed">
        {label}
      </Text>
      <Text component="dd" m={0} size="lg" fw={600} c={color}>
        {value.toLocaleString()}
      </Text>
    </Box>
  );
};

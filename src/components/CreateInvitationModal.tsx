import { useState } from 'react';
import type { FormEvent } from 'react';
import { Modal, TextInput, Button, Group, Stack, Text } from '@mantine/core';
import { DateTimePicker } from '@mantine/dates';

export interface CreateInvitationValues {
  groomName: string;
  brideName: string;
  weddingDate: string;
}

interface CreateInvitationModalProps {
  opened: boolean;
  onClose: () => void;
  onSubmit: (values: CreateInvitationValues) => void;
  loading?: boolean;
}

interface FormErrors {
  groomName?: string;
  brideName?: string;
  weddingDate?: string;
}

const NAME_MAX_LENGTH = 50;

export const CreateInvitationModal = ({
  opened,
  onClose,
  onSubmit,
  loading = false,
}: CreateInvitationModalProps) => {
  const [groomName, setGroomName] = useState('');
  const [brideName, setBrideName] = useState('');
  const [weddingDate, setWeddingDate] = useState<Date | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});

  const handleClose = () => {
    if (loading) {
      return;
    }
    setGroomName('');
    setBrideName('');
    setWeddingDate(null);
    setErrors({});
    onClose();
  };

  const handleDateChange = (value: Date | string | null) => {
    const dateValue = typeof value === 'string' ? new Date(value) : value;
    setWeddingDate(dateValue && !isNaN(dateValue.getTime()) ? dateValue : null);
    setErrors((prev) => ({ ...prev, weddingDate: undefined }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedGroom = groomName.trim();
    const trimmedBride = brideName.trim();
    const nextErrors: FormErrors = {
      groomName: trimmedGroom ? undefined : '신랑 이름을 입력해주세요.',
      brideName: trimmedBride ? undefined : '신부 이름을 입력해주세요.',
      weddingDate: weddingDate ? undefined : '예식 일시를 선택해주세요.',
    };
    setErrors(nextErrors);
    if (!trimmedGroom || !trimmedBride || !weddingDate) {
      return;
    }
    onSubmit({
      groomName: trimmedGroom,
      brideName: trimmedBride,
      weddingDate: weddingDate.toISOString(),
    });
  };

  return (
    <Modal opened={opened} onClose={handleClose} title="새 청첩장 만들기" centered size="md">
      <form onSubmit={handleSubmit} noValidate>
        <Stack gap="md">
          <Text size="sm" c="dimmed" style={{ wordBreak: 'keep-all' }}>
            신랑·신부 이름과 예식 일시를 입력하면 청첩장을 만들어요. 예식장과 나머지 내용은 편집
            화면에서 채울 수 있어요.
          </Text>
          <Group grow align="flex-start">
            <TextInput
              label="신랑 이름"
              value={groomName}
              onChange={(event) => {
                setGroomName(event.currentTarget.value);
                setErrors((prev) => ({ ...prev, groomName: undefined }));
              }}
              error={errors.groomName}
              maxLength={NAME_MAX_LENGTH}
              required
              withAsterisk
              data-autofocus
            />
            <TextInput
              label="신부 이름"
              value={brideName}
              onChange={(event) => {
                setBrideName(event.currentTarget.value);
                setErrors((prev) => ({ ...prev, brideName: undefined }));
              }}
              error={errors.brideName}
              maxLength={NAME_MAX_LENGTH}
              required
              withAsterisk
            />
          </Group>
          <DateTimePicker
            label="예식 일시"
            placeholder="날짜와 시간을 선택하세요"
            value={weddingDate}
            onChange={handleDateChange}
            error={errors.weddingDate}
            valueFormat="YYYY-MM-DD HH:mm"
            submitButtonProps={{ 'aria-label': '예식 일시 선택 완료' }}
            required
            withAsterisk
          />
          <Group justify="flex-end" mt="sm">
            <Button variant="subtle" color="gray" onClick={handleClose} disabled={loading}>
              취소
            </Button>
            <Button type="submit" color="pink" loading={loading}>
              만들기
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
};

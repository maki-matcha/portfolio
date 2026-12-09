import { createToaster, Portal, Stack, Toast, Toaster } from '@chakra-ui/react'

export const toaster = createToaster({ placement: 'bottom', pauseOnPageIdle: true, max: 2 })

export function AppToaster() {
  return (
    <Portal>
      <Toaster toaster={toaster} insetInline={{ mdDown: '4' }}>
        {(toast) => (
          <Toast.Root bg="ink" color="ivory" boxShadow="none" borderRadius="full" px="5" py="3" width="auto">
            <Toast.Indicator color="orange.500" />
            <Stack gap="0" flex="1">
              {toast.title && <Toast.Title fontSize="15px" fontWeight="600">{toast.title}</Toast.Title>}
              {toast.description && <Toast.Description>{toast.description}</Toast.Description>}
            </Stack>
          </Toast.Root>
        )}
      </Toaster>
    </Portal>
  )
}

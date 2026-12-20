// components/templates/PageLayout/PageLayout.tsx
import { Flex, Box } from '@chakra-ui/react';
import {Toolbar} from "@albion-type/components/molecules";

interface PageLayoutProps {
  children: React.ReactNode;
  sidebar?: React.ReactNode;
}

export const PageLayout = ({ children, sidebar }: PageLayoutProps) => {
  return (
    <Flex direction="column" height="100vh" bg="gray.50">
      <Box as="header" bg="white" borderBottom="1px" borderColor="gray.200" px={6} py={4}>
        <Toolbar />
      </Box>

      <Flex flex="1" overflow="hidden">
        {sidebar && (
          <Box
            as="aside"
            width="240px"
            bg="white"
            borderRight="1px"
            borderColor="gray.200"
            p={4}
            overflowY="auto"
          >
            {sidebar}
          </Box>
        )}

        <Box flex="1" p={6} overflowY="auto">
          {children}
        </Box>
      </Flex>
    </Flex>
  );
};

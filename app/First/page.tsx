'use client'

import { Text, Input, Field, Stack, Button, Box, Card, Badge, Container, Heading, NativeSelect } from "@chakra-ui/react";
import explainRMP from "@/data/whatIsRMP.json";
import { useRouter } from "next/navigation";
import { useLang, useStorageItem, type Lang } from "@/lib/storage";

export default function First() {
    const [lang, setLang] = useLang();
    const [storedName, setStoredName] = useStorageItem("session", "userName");
    const name = storedName ?? "";
    const isNameValid = name.trim().length > 0;

    const handleNameChange = (value: string) => {
        // 입력란을 비우면 예전 이름도 함께 지움
        setStoredName(value ? value : null);
    };

    const router = useRouter();
    const handleStart = () => {
        if (!isNameValid) return;
        router.push("/Survey");
    };

    return (
        <Box
            bg="gray.50"
            minH="100vh"
            display="flex"
            flexDirection="column"
            justifyContent="center"
            alignItems="center"
            py={{ base: 8, md: 12 }}
            px={4}
        >
            <Container maxW="800px">
                {/* 언어 선택 드롭다운 (우측 상단) */}
                <Box display="flex" justifyContent="flex-end" mb={6}>
                    <Box w="140px" bg="white" rounded="md" shadow="sm">
                        <NativeSelect.Root size="sm">
                            <NativeSelect.Field
                                value={lang}
                                onChange={(e) => setLang(e.target.value as Lang)}
                                fontWeight="medium"
                            >
                                <option value="ko">🇰🇷 한국어</option>
                                <option value="en">🇺🇸 English</option>
                                <option value="ja">🇯🇵 日本語</option>
                                <option value="zh">🇨🇳 中文</option>
                            </NativeSelect.Field>
                            <NativeSelect.Indicator />
                        </NativeSelect.Root>
                    </Box>
                </Box>

                {/* 메인 랜딩 카드 */}
                <Card.Root
                    bg="white"
                    shadow="lg"
                    rounded="2xl"
                    border="1px solid"
                    borderColor="gray.100"
                    overflow="hidden"
                >
                    <Card.Body p={{ base: 6, md: 10 }}>
                        <Stack gap={6} textAlign="center" alignItems="center">
                            {/* 상단 뱃지 */}
                            <Badge colorPalette="teal" variant="plain" size="lg" px={3} py={1} rounded="full">
                                RMP Motivation Profile
                            </Badge>

                            {/* 헤드라인 타이틀 */}
                            <Stack gap={2}>
                                <Heading
                                    as="h1"
                                    size={{ base: "2xl", md: "3xl" }}
                                    fontWeight="bold"
                                    color="gray.800"
                                    letterSpacing="tight"
                                >
                                    {explainRMP[lang].title}
                                </Heading>
                                <Text
                                    fontSize={{ base: "md", md: "lg" }}
                                    color="teal.600"
                                    fontWeight="semibold"
                                >
                                    {explainRMP[lang].subtitle}
                                </Text>
                            </Stack>

                            {/* 설명 본문 */}
                            <Text
                                fontSize={{ base: "sm", md: "md" }}
                                color="gray.600"
                                lineHeight="relaxed"
                                whiteSpace="pre-line"
                                maxW="640px"
                            >
                                {explainRMP[lang].description}
                            </Text>

                            {/* 소요 시간 안내 뱃지/박스 */}
                            <Box
                                bg="teal.50"
                                color="teal.800"
                                px={4}
                                py={2.5}
                                rounded="xl"
                                fontWeight="medium"
                                fontSize="sm"
                                border="1px solid"
                                borderColor="teal.100"
                            >
                                {explainRMP[lang].time}
                            </Box>

                            {/* 검사 전 유의사항 카드 */}
                            <Box
                                w="100%"
                                bg="gray.50"
                                p={{ base: 5, md: 6 }}
                                rounded="xl"
                                textAlign="left"
                                border="1px solid"
                                borderColor="gray.200"
                            >
                                <Text
                                    fontWeight="bold"
                                    fontSize="md"
                                    color="gray.800"
                                    mb={3}
                                    display="flex"
                                    alignItems="center"
                                    gap={1}
                                >
                                    {explainRMP[lang].notice_title}
                                </Text>

                                <Stack gap={2.5} fontSize={{ base: "xs", md: "sm" }} color="gray.700">
                                    <Box display="flex" gap={2}>
                                        <Text color="teal.500" fontWeight="bold">1.</Text>
                                        <Text>{explainRMP[lang].notice_1}</Text>
                                    </Box>
                                    <Box display="flex" gap={2}>
                                        <Text color="teal.500" fontWeight="bold">2.</Text>
                                        <Text>{explainRMP[lang].notice_2}</Text>
                                    </Box>
                                    <Box display="flex" gap={2}>
                                        <Text color="teal.500" fontWeight="bold">3.</Text>
                                        <Text>
                                            {explainRMP[lang].notice_3
                                                .split(/<strong>(.*?)<\/strong>/)
                                                .map((part, i) =>
                                                    i % 2 === 1 ? <strong key={i}>{part}</strong> : part
                                                )}
                                        </Text>
                                    </Box>
                                </Stack>
                            </Box>

                            <Box
                                w="100%"
                                maxW="400px"
                                bg="gray.50"
                                p={4}
                                rounded="xl"
                                border="1px solid"
                                borderColor="gray.200"
                                textAlign="left"
                            >
                                <Field.Root>
                                    <Field.Label fontSize="sm" fontWeight="semibold" color="gray.700" mb={2}>
                                        {explainRMP[lang].name_label}
                                    </Field.Label>
                                    <Input
                                        size="lg"
                                        rounded="xl"
                                        bg="white"
                                        borderColor="gray.200"
                                        placeholder={explainRMP[lang].name_placeholder}
                                        value={name}
                                        onChange={(e) => handleNameChange(e.target.value)}
                                        _placeholder={{ color: "gray.400" }}
                                        _focusVisible={{ borderColor: "teal.400", boxShadow: "0 0 0 1px var(--chakra-colors-teal-400)" }}
                                    />
                                </Field.Root>
                            </Box>

                            {/* 테스트 시작 버튼 */}
                            <Button
                                colorPalette="teal"
                                size="lg"
                                w="100%"
                                maxW="400px"
                                h="54px"
                                fontSize="md"
                                fontWeight="bold"
                                rounded="xl"
                                shadow="md"
                                _hover={{ transform: "translateY(-2px)", shadow: "lg" }}
                                transition="all 0.2s"
                                onClick={handleStart}
                                disabled={!isNameValid}
                                mt={2}
                            >
                                {explainRMP[lang].start_btn}
                            </Button>
                        </Stack>
                    </Card.Body>
                </Card.Root>
            </Container>
        </Box>
    );
}

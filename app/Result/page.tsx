'use client'

import { Text, Stack, Box } from "@chakra-ui/react";
import { useEffect, useState } from "react";
// import questions from "../../questions.json";
// import answerOptions from "../../answer.json";
import results from "@/data/result.json";


export default function Result() {
    const [lang, setLang] = useState<keyof typeof results[0]["text"]>("en");
    const [rankedData, setRankedData] = useState<any[]>([]);
    useEffect(() => {
        const rankedData = JSON.parse(sessionStorage.getItem("result") || "null");
        const lang = localStorage.getItem("lang") as keyof typeof results[0]["text"];
        if (lang) {
            setLang(lang);
        }
        if (rankedData) {
            setRankedData(rankedData);
        }
    }, []);




    return (
        <form>
            <Box
                bg={"bg.warning"}
                position="relative"
                minH="100vh"
                display={"flex"}
                flexDirection={"column"}
                alignItems={"center"}
                p={5}
            >
                <Stack
                    textAlign={"center"}
                    borderColor={"black"}
                >

                    {/* 상단의 제목 */}
                    <Box>
                        <Text>
                            RMP Test Result
                        </Text>
                    </Box>

                    {/* 질문지 */}
                    <Box
                        p={5}
                        borderColor={"black"}
                        textAlign="left"
                    >
                        <Stack gap={6} >
                            {rankedData?.map((item: any, index: number) => (
                                <Box key={index}>
                                    <Text
                                        fontSize={24}
                                        whiteSpace="pre-line"
                                        fontWeight="bold"
                                        mb={2}>
                                        {index + 1}. {results[item]?.title[lang]}
                                    </Text>
                                    <Text
                                        fontSize={20}
                                        whiteSpace="pre-line"
                                        lineHeight="1.5"
                                    >
                                        {results[item]?.text[lang]}
                                    </Text>
                                </Box>
                            ))}
                        </Stack>
                    </Box>
                </Stack>

            </Box >
        </form>
    );
}

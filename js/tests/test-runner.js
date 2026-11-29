import { runRCTests } from "./rc-test.js";
import { runRLCTests } from "./rlc-test.js";

export function runAllTests() {

    const results = [];

    const testGroups = [
        { name: "RC System", fn: runRCTests },
        { name: "RLC System", fn: runRLCTests }
    ];

    for (const group of testGroups) {

        try {

            const result = group.fn();

            results.push({
                group: group.name,
                passed: result.passed,
                failedCount: result.failedCount ?? (result.passed ? 0 : 1),
                tests: result.tests ?? [],
                error: null
            });

        } catch (error) {

            results.push({
                group: group.name,
                passed: false,
                failedCount: 1,
                tests: [],
                error: error.message || String(error)
            });
        }
    }

    const totalFailed = results.reduce(
        (sum, r) => sum + r.failedCount,
        0
    );

    const allPassed = totalFailed === 0;

    console.group("Test Runner Summary");
    console.log(`Groups: ${results.length}`);
    console.log(`Total failed: ${totalFailed}`);
    console.log(`Status: ${allPassed ? "ALL PASSED ✅" : "FAILED ❌"}`);
    results.forEach(r => {
        console.log(`- ${r.group}: ${r.passed ? "PASS" : "FAIL"}${r.error ? " (" + r.error + ")" : ""}`);
    });
    console.groupEnd();

    return { results, allPassed, totalFailed };
}
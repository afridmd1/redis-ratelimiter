const URL = "http://localhost:8080/";

const requests = Array.from({ length: 20 }, (_, index) =>
  fetch(URL)
    .then(async (response) => {
      const body = await response.json();

      return {
        request: index + 1,
        status: response.status,
        body,
      };
    })
    .catch((error) => {
      throw {
        request: index + 1,
        error: error.message,
      };
    }),
);

const results = await Promise.allSettled(requests);

const fulfilled = results.filter((result) => result.status === "fulfilled");

const rejected = results.filter((result) => result.status === "rejected");

console.log(`\nTotal: ${results.length}`);
console.log(`Fulfilled: ${fulfilled.length}`);
console.log(`Rejected: ${rejected.length}`);

console.log("\n--- Results ---");

results.forEach((result) => {
  if (result.status === "fulfilled") {
    console.log(
      `Request ${result.value.request}: ${result.value.status}`,
      result.value.body,
    );
  } else {
    console.log(`Request ${result.reason.request}: REJECTED`, result.reason);
  }
});

# Applied AI Lab

Three small browser experiments for exploring predictions and evidence. All inputs stay in memory on the device. Reload to restore the examples.

| Experiment | Method | How to check it |
| --- | --- | --- |
| Machine risk | Logistic regression on a seeded synthetic process | Compare held-out accuracy with the always-negative baseline. Temperature, vibration and operating hours are simulated. |
| Cash flow | Least squares on monthly net income in MAD | Compare mean absolute error with a last-value forecast using expanding windows starting at three months. |
| Document search | Sparse TF-IDF vectors and cosine similarity | Inspect the three highest scoring passages and their original numbers. Unmatched queries return no results. |

## Run locally

Use Node 22 or newer for tests. Any static HTTP server can serve the browser demos.

```sh
node --test test.mjs
python3 -m http.server 8080 --bind 127.0.0.1
```

Open http://127.0.0.1:8080/ and adjust the inputs.

## Check a forecast by hand

Paste [these five sample months](examples/cash-flow.csv) into the [cash flow demo](https://sqtnrv.github.io/applied-ai-lab/#finance). Each row contains income and expenses in MAD, oldest first. Omit the header and use a decimal point for cents.

Income stays at 5,000 while expenses fall by 100 each month. The balance rises from −100 to 300. The fitted line projects **400, 500 and 600 MAD** for the next three months. On the two historical predictions, the trend misses by zero and repeating the previous month misses by 100 MAD each time.

Try changing the last expense to 5,300. Watch how the forecast and both errors change when the trend breaks.

## Optional local question answering

The browser shows original passages. The command line can also pass those passages to a local Ollama model. Use a local model you already have installed and a plain text file with one passage per line.

```sh
node ask.mjs examples/maintenance.txt Where are the vibration logs?
OLLAMA_MODEL=llama3.2 node ask.mjs examples/maintenance.txt Where are the vibration logs?
```

The second command requires Ollama on loopback port 11434 with the named model available. Verify generated answers against the printed excerpts. Similarity measures word overlap and cannot establish factual correctness.

## Limits

The machine model learns a deliberately simple simulated relationship. The cash flow model ignores seasonality and unexpected events. These examples are for learning. They have not been validated for real maintenance or financial decisions.

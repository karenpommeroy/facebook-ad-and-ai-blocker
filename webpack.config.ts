import CopyPlugin from "copy-webpack-plugin";
import path from "path";

import type {Configuration} from "webpack";

const config: Configuration = {
    mode: "development",
    devtool: "source-map",
    entry: {
        popup: "./src/popup/index.tsx",
        content: "./src/content/index.ts",
        background: "./src/background/index.ts",
    },
    output: {
        path: path.resolve(__dirname, "dist"),
        filename: "[name].js",
        clean: true,
    },
    resolve: {extensions: [".ts", ".tsx", ".js"]},
    module: {
        rules: [
            {test: /\.tsx?$/, use: "ts-loader", exclude: /node_modules/},
            {
                test: /\.styl$/i,
                use: [
                    "style-loader",
                    {loader: "css-loader", options: {modules: {namedExport: false, exportLocalsConvention: "camel-case-only"}}},
                    "stylus-loader",
                ],
            },
        ],
    },
    performance: {
        maxAssetSize: 400 * 1024,
        maxEntrypointSize: 400 * 1024,
    },
    plugins: [new CopyPlugin({patterns: [{from: "public"}]})],
};

export default config;

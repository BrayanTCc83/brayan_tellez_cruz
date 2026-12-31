const HostConfig = {
    get HOST_URL(): string {
        return process.env.HOST_URL ?? import.meta.env.HOST_URL;
    },
};

export default HostConfig;

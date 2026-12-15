FROM debian:trixie-slim

RUN rm /etc/apt/apt.conf.d/docker-clean
RUN --mount=type=cache,target=/var/cache/apt \
    --mount=type=cache,target=/var/lib/apt \
    apt-get update \
    && apt-get install -y --no-install-recommends \
    ca-certificates \
    sudo \
    curl \
    git \
    tzdata \
    locales-all \
    jq \
    libatomic1 \
    openssh-client \
    gh \
    && rm -rf /var/lib/apt/lists/*

ENV TZ=Asia/Tokyo

# vscodeユーザーの作成
RUN useradd -m vscode -s /bin/bash && usermod -aG vscode vscode
RUN echo "vscode ALL=(ALL) NOPASSWD:ALL" >> /etc/sudoers

USER vscode
WORKDIR /home/vscode
RUN cat <<'EOF' >> /home/vscode/.bashrc
# Show current git branch in prompt when inside a git repository.
parse_git_branch() {
    git branch --show-current 2>/dev/null | sed -n '1{s/.*/ (&)/;p;}'
}
export PS1='\[\033[01;32m\]\u \[\033[01;34m\]➜ \[\033[01;36m\]\w\[\033[01;31m\]$(parse_git_branch)\[\033[00m\] \$ '
EOF

# nvm, node.js, pnpmのインストール
SHELL ["/bin/bash", "-c"]

RUN curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.4/install.sh | bash \
    && . "$HOME/.nvm/nvm.sh" \
    && nvm install --lts \
    && nvm use --lts \
    && curl -fsSL https://get.pnpm.io/install.sh | ENV="$HOME/.bashrc" SHELL="$(which bash)" bash -
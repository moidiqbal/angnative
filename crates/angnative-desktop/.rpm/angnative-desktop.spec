%define __spec_install_post %{nil}
%define __os_install_post %{_dbpath}/brp-compress
%define debug_package %{nil}

Name: angnative-desktop
Summary: AngNative Desktop Shell - Native desktop application
Version: @@VERSION@@
Release: @@RELEASE@@%{?dist}
License: MIT
Group: Applications/System
Source0: %{name}-%{version}.tar.gz

BuildRequires: cargo >= 1.70
BuildRequires: rust >= 1.70
BuildRequires: desktop-file-utils
BuildRequires: libappstream-glib
Requires: mesa-libgbm
Requires: vulkan-loader
Requires: libxkbcommon
Requires: libxcb
Requires: wayland-client
Requires: wayland-cursor
Requires: wayland-egl
Requires: libglvnd-glx
Requires: libglvnd-egl

BuildRoot: %{_tmppath}/%{name}-%{version}-%{release}-root

%description
AngNative Desktop Shell provides a native desktop application runtime for Angular applications.
It uses winit for window management and wgpu for GPU-accelerated rendering.
No Electron, no WebView — pure native desktop rendering.

%prep
%setup -q

%build
export CARGO_HOME=%{_builddir}/%{name}-%{version}/.cargo
export RUSTUP_HOME=%{_builddir}/%{name}-%{version}/.rustup
cargo build --release --locked

%install
rm -rf %{buildroot}
mkdir -p %{buildroot}%{_bindir}
mkdir -p %{buildroot}%{_datadir}/applications
mkdir -p %{buildroot}%{_datadir}/icons/hicolor/256x256/apps
mkdir -p %{buildroot}%{_datadir}/metainfo

# Install binary
install -m 755 target/release/angnative-desktop %{buildroot}%{_bindir}/angnative-desktop

# Install desktop entry
cat > %{buildroot}%{_datadir}/applications/angnative-desktop.desktop << 'EOF'
[Desktop Entry]
Name=AngNative Desktop
Comment=Native desktop runtime for Angular applications
Exec=angnative-desktop
Icon=angnative-desktop
Terminal=false
Type=Application
Categories=Development;IDE;
StartupNotify=true
EOF

# Install appstream metadata
cat > %{buildroot}%{_datadir}/metainfo/angnative-desktop.metainfo.xml << 'EOF'
<?xml version="1.0" encoding="UTF-8"?>
<component type="desktop-application">
  <id>angnative-desktop</id>
  <name>AngNative Desktop</name>
  <summary>Native desktop runtime for Angular applications</summary>
  <description>
    <p>AngNative Desktop Shell provides a native desktop application runtime for Angular applications.</p>
    <p>It uses winit for window management and wgpu for GPU-accelerated rendering.</p>
  </description>
  <project_license>MIT</project_license>
  <url type="homepage">https://github.com/angnative/angnative</url>
  <launchable type="desktop-id">angnative-desktop.desktop</launchable>
  <provides>
    <binary>angnative-desktop</binary>
  </provides>
</component>
EOF

%check
desktop-file-validate %{buildroot}%{_datadir}/applications/angnative-desktop.desktop
appstream-util validate-relax --nonet %{buildroot}%{_datadir}/metainfo/angnative-desktop.metainfo.xml

%files
%license LICENSE
%doc README.md
%{_bindir}/angnative-desktop
%{_datadir}/applications/angnative-desktop.desktop
%{_datadir}/icons/hicolor/256x256/apps/angnative-desktop.png
%{_datadir}/metainfo/angnative-desktop.metainfo.xml

%changelog
* $(date +"%a %b %d %Y") AngNative Team <team@angnative.dev> - @@VERSION@@-@@RELEASE@@
- Initial RPM release

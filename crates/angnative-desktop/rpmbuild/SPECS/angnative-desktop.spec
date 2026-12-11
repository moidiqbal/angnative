%define __spec_install_post %{nil}
%define __os_install_post %{_dbpath}/brp-compress
%define debug_package %{nil}

Name: angnative-desktop
Summary: AngNative Desktop Shell - Native desktop application
Version: 0.17.1
Release: 1%{?dist}
License: MIT
Group: Applications/System
Source0: angnative-desktop
Source1: market-pulse-bundle.qjsbc
Source2: LICENSE
Source3: angnative-desktop.png

BuildRequires: desktop-file-utils
Requires: curl
Requires: fontconfig
Requires: google-noto-sans-vf-fonts
Requires: mesa-libgbm
Requires: vulkan-loader
Requires: libxkbcommon
Requires: libxcb
Requires: libwayland-client
Requires: libwayland-cursor
Requires: libwayland-egl
Requires: libglvnd-glx
Requires: libglvnd-egl

BuildRoot: %{_tmppath}/%{name}-%{version}-%{release}-root

%description
AngNative Desktop Shell provides a native desktop application runtime for Angular applications.
It uses winit for window management and wgpu for GPU-accelerated rendering.
No Electron, no WebView — pure native desktop rendering.

%prep
%setup -q -c -T
# Copy pre-built binary and assets to source tree
cp %{SOURCE0} %{SOURCE1} %{SOURCE2} %{SOURCE3} .

%build
# Binary already built, just verify
ls -la angnative-desktop

%install
rm -rf %{buildroot}
mkdir -p %{buildroot}%{_bindir}
mkdir -p %{buildroot}%{_datadir}/applications
mkdir -p %{buildroot}%{_datadir}/icons/hicolor/256x256/apps
mkdir -p %{buildroot}%{_datadir}/metainfo
mkdir -p %{buildroot}%{_datadir}/angnative-desktop

# Install binary
install -m 755 angnative-desktop %{buildroot}%{_bindir}/angnative-desktop
install -m 644 market-pulse-bundle.qjsbc %{buildroot}%{_datadir}/angnative-desktop/market-pulse-bundle.qjsbc

# Install icon
install -m 644 angnative-desktop.png %{buildroot}%{_datadir}/icons/hicolor/256x256/apps/angnative-desktop.png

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
# appstream-util validate-relax --nonet %{buildroot}%{_datadir}/metainfo/angnative-desktop.metainfo.xml || true

%files
%license LICENSE
%{_bindir}/angnative-desktop
%{_datadir}/applications/angnative-desktop.desktop
%{_datadir}/icons/hicolor/256x256/apps/angnative-desktop.png
%{_datadir}/metainfo/angnative-desktop.metainfo.xml
%dir %{_datadir}/angnative-desktop
%{_datadir}/angnative-desktop/market-pulse-bundle.qjsbc

%changelog
* Fri Dec 11 2026 AngNative Team <team@angnative.dev> - 0.17.1-1
- Draw Market Pulse text and charts and handle desktop input, history and quote polling.

* Wed Dec 11 2024 AngNative Team <team@angnative.dev> - 0.1.0-1
- Initial RPM release
